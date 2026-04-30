export async function POST(req: Request) {
    try {
        const { message, history } = await req.json();

        if (!message) {
            return Response.json({ error: "Message is required" }, { status: 400 });
        }

        const apiKey = process.env.GEMINI_API_KEY?.trim();

        if (!apiKey) {
            return Response.json({ error: "API key is missing in environment variables" }, { status: 500 });
        }

        // Restoring the exact URL and model that the user mentioned was working
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const systemPrompt = "You are a professional Election Assistant AI. Your goal is to help users understand the election process, voting procedures, and timelines. Be neutral, accurate, and helpful. Break down complex topics into simple steps. Always maintain a non-partisan tone.";

        const contents = [
            { role: "user", parts: [{ text: systemPrompt }] },
            { role: "model", parts: [{ text: "Understood. I am acting as your professional Election Assistant." }] },
            ...(history || []).map((h: any) => ({
                role: h.role === "model" ? "model" : "user",
                parts: h.parts
            })),
            { role: "user", parts: [{ text: message }] }
        ];

        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ contents }),
        });

        const data = await res.json();
        
        if (data.error) {
            console.error("Gemini API Error:", data.error);
            return Response.json({ error: data.error.message }, { status: 500 });
        }

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
        return Response.json({ text });
    } catch (error: any) {
        console.error("Chat API Error:", error);
        return Response.json({ error: "Failed to communicate with AI" }, { status: 500 });
    }
}