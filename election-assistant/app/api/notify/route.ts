import { db } from "@/app/lib/firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { NextResponse } from "next/server";
import { verifyAuth } from "@/app/lib/serverAuth";
import { sanitizeContent } from "@/app/lib/sanitization";
import { z } from "zod";

const notifySchema = z.object({
    title: z.string().min(1, "Title is required").max(200, "Title too long"),
    description: z.string().min(1, "Description is required").max(1000, "Description too long"),
    type: z.enum(["info", "warning", "success", "error"]).default("info"),
});

export async function POST(req: Request) {
    // Verify authentication
    const user = await verifyAuth(req);
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();

        // Zod validation
        const parsed = notifySchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { title, description, type } = parsed.data;

        // Sanitize fields before storing
        const safeTitle = sanitizeContent(title);
        const safeDescription = sanitizeContent(description);

        const docRef = await addDoc(collection(db, "notifications"), {
            title: safeTitle,
            description: safeDescription,
            type,
            isRead: false,
            userId: user.uid,
            createdAt: Timestamp.now()
        });

        return NextResponse.json({ success: true, id: docRef.id });
    } catch (error: unknown) {
        // Log full error server-side; return fixed message to client
        console.error("API Notification Error:", error);
        return NextResponse.json({ error: "An unexpected error occurred. Please try again." }, { status: 500 });
    }
}
