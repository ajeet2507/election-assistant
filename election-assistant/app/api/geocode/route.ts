import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/app/lib/serverAuth";

const geocodeSchema = z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
});

/**
 * POST /api/geocode
 * Server-side proxy for Google Geocoding API.
 * The API key (GOOGLE_MAPS_SERVER_KEY) is never exposed to the client.
 */
export async function POST(req: Request) {
    const decodedToken = await verifyAuth(req);
    if (!decodedToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const serverKey = process.env.GOOGLE_MAPS_SERVER_KEY;
    if (!serverKey) {
        console.error("GOOGLE_MAPS_SERVER_KEY is not set");
        return NextResponse.json({ error: "Geocoding service unavailable" }, { status: 503 });
    }

    try {
        const body = await req.json();
        const parsed = geocodeSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Invalid coordinates", details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { lat, lng } = parsed.data;
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${serverKey}`;

        const response = await fetch(url, { next: { revalidate: 3600 } }); // cache 1 hr
        if (!response.ok) {
            console.error("Google Geocode API error", response.status);
            return NextResponse.json({ error: "Geocoding failed" }, { status: 502 });
        }

        const data = await response.json();

        if (data.status !== "OK" || !data.results?.length) {
            return NextResponse.json({ address: null });
        }

        return NextResponse.json({ address: data.results[0].formatted_address });
    } catch (error) {
        console.error("Geocode proxy error:", error);
        return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
    }
}
