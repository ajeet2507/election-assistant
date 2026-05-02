import { NextResponse } from "next/server";
import { chatInputSchema } from "@/app/lib/validation";
import { sanitizeContent } from "@/app/lib/sanitization";
import { verifyAuth } from "@/app/lib/serverAuth";
import { GoogleGenerativeAI } from "@google/generative-ai";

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

        const { message, history, language = "English" } = result.data;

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

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const systemPrompt = `You are a professional Election Assistant AI. Your goal is to help users understand the election process, voting procedures, and timelines. Be neutral, accurate, and helpful. Break down complex topics into simple steps. Always maintain a non-partisan tone. Please respond in ${language}.`;

        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: systemPrompt }] },
                { role: "model", parts: [{ text: `Understood. I am acting as your professional Election Assistant. I will respond in ${language}.` }] },
                ...(history || []).map((h: { role: string; parts: { text: string }[] }) => ({
                    role: h.role === "model" ? "model" : "user",
                    parts: h.parts
                })),
            ],
        });

        const resultStream = await chat.sendMessageStream(sanitizedMessage);

        const stream = new ReadableStream({
            async start(controller) {
                try {
                    for await (const chunk of resultStream.stream) {
                        const chunkText = chunk.text();
                        if (chunkText) {
                            controller.enqueue(new TextEncoder().encode(chunkText));
                        }
                    }
                    controller.close();
                } catch (error) {
                    console.error("Streaming Error:", error);
                    controller.error(error);
                }
            }
        });

        return new Response(stream, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        });

    } catch (error) {
        console.error("Chat API Error:", error);
        return NextResponse.json({ 
            success: false, 
            error: "An unexpected error occurred" 
        }, { status: 500 });
    }
}