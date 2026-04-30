import { db } from "@/app/lib/firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { title, description, type = "info" } = await req.json() as { title: string; description: string; type?: string };

        if (!title || !description) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const docRef = await addDoc(collection(db, "notifications"), {
            title,
            description,
            type,
            isRead: false,
            createdAt: Timestamp.now()
        });

        return NextResponse.json({ success: true, id: docRef.id });
    } catch (error: unknown) {
        console.error("API Notification Error:", error);
        const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
