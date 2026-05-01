import { NextResponse } from "next/server";
import { chatInputSchema } from "@/app/lib/validation";
import { sanitizeContent } from "@/app/lib/sanitization";
import { verifyAuth } from "@/app/lib/serverAuth";

export async function POST(req: Request) {
    try {
        // 1. Verify Authentication
        const userToken = await verifyAuth(req);
        if (!userToken) {
            return NextResponse.json({
                success: false,
                error: "Unauthorized access"
            }, { status: 401 });
        }

        const body = await req.json();
        
        // 2. Validate Input
        const result = chatInputSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ 
                success: false, 
                error: result.error?.issues?.[0]?.message ?? "Validation failed"
            }, { status: 400 });
        }

        const { message, history } = result.data;

        // 3. Sanitize Input
        const sanitizedMessage = sanitizeContent(message);

        const apiKey = process.env.GEMINI_API_KEY?.trim();
        if (!apiKey) {
            console.error("API Key missing");
            return NextResponse.json({ 
                success: false, 
                error: "System configuration error" 
            }, { status: 500 });
        }

        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const systemPrompt = "You are a professional Election Assistant AI. Your goal is to help users understand the election process, voting procedures, and timelines. Be neutral, accurate, and helpful. Break down complex topics into simple steps. Always maintain a non-partisan tone.";

        const contents = [
            { role: "user", parts: [{ text: systemPrompt }] },
            { role: "model", parts: [{ text: "Understood. I am acting as your professional Election Assistant." }] },
            ...(history || []).map((h: any) => ({
                role: h.role === "model" ? "model" : "user",
                parts: h.parts
            })),
            { role: "user", parts: [{ text: sanitizedMessage }] }
        ];

        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents }),
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            console.error("Gemini API Error:", errorData);
            return NextResponse.json({ 
                success: false, 
                error: "AI service is temporarily unavailable" 
            }, { status: 503 });
        }

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
        
        return NextResponse.json({ 
            success: true, 
            data: { text: sanitizeContent(text) } 
        });

    } catch (error: any) {
        console.error("Chat API Error:", error);
        return NextResponse.json({ 
            success: false, 
            error: "An unexpected error occurred" 
        }, { status: 500 });
    }
}