import { NextResponse } from "next/server";
import { verifyAuth } from "@/app/lib/serverAuth";
import { z } from "zod";

const placesSchema = z.object({
    location: z.object({
        lat: z.number(),
        lng: z.number()
    }),
    radius: z.number().default(3000),
    type: z.string().default('school')
});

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
        const result = placesSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ 
                success: false, 
                error: "Invalid request parameters" 
            }, { status: 400 });
        }

        const { location, radius, type } = result.data;
        const apiKey = process.env.GOOGLE_MAPS_SERVER_KEY;

        if (!apiKey) {
            console.error("Server API Key missing");
            return NextResponse.json({ 
                success: false, 
                error: "System configuration error" 
            }, { status: 500 });
        }

        // 3. Call Google Places API (Nearby Search)
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${location.lat},${location.lng}&radius=${radius}&type=${type}&key=${apiKey}`;

        const res = await fetch(url, {
            next: { revalidate: 3600 } // Cache for 1 hour
        });

        if (!res.ok) {
            return NextResponse.json({ 
                success: false, 
                error: "Google Places API error" 
            }, { status: 502 });
        }

        const data = await res.json();

        // 4. Transform and return results
        interface GooglePlace {
            place_id: string;
            name: string;
            vicinity?: string;
            geometry?: {
                location?: {
                    lat: number;
                    lng: number;
                };
            };
        }

        const booths = (data.results || []).slice(0, 10).map((place: GooglePlace, index: number) => ({
            id: place.place_id || `synthetic-${location.lat}-${location.lng}-${index}`,
            name: place.name || 'Unknown Location',
            address: place.vicinity || 'Address not available',
            distance: 'Nearby',
            lat: place.geometry?.location?.lat || location.lat,
            lng: place.geometry?.location?.lng || location.lng
        }));

        return NextResponse.json({
            success: true,
            data: booths
        });

    } catch (error) {
        console.error("Places Proxy Error:", error);
        return NextResponse.json({ 
            success: false, 
            error: "Internal server error during Places lookup" 
        }, { status: 500 });
    }
}
