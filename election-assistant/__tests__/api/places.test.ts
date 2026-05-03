export {};
/**
 * Tests for /api/places route
 * @jest-environment node
 */

const mockFetch = jest.fn();
global.fetch = mockFetch;

jest.mock("next/server", () => ({
    NextResponse: {
        json: jest.fn((body: unknown, init?: { status?: number }) => ({
            status: init?.status ?? 200,
            json: async () => body,
        })),
    },
}));

let mockVerifyAuthResult: Record<string, unknown> | null = null;
jest.mock("@/app/lib/serverAuth", () => ({
    verifyAuth: jest.fn(() => Promise.resolve(mockVerifyAuthResult)),
}));

function makeRequest(body: unknown): Request {
    return new Request("http://localhost/api/places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

function mockGoogleResponse(status: number, data: unknown) {
    mockFetch.mockResolvedValueOnce({
        ok: status >= 200 && status < 300,
        status,
        json: async () => data,
    });
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("@/app/api/places/route");

describe("POST /api/places", () => {
    const ORIGINAL_ENV = process.env;

    beforeEach(() => {
        jest.clearAllMocks();
        process.env = { ...ORIGINAL_ENV, GOOGLE_MAPS_SERVER_KEY: "test-server-key" };
        mockVerifyAuthResult = { uid: "user-123" };
    });

    afterAll(() => {
        process.env = ORIGINAL_ENV;
    });

    describe("Authentication", () => {
        it("returns 401 when unauthorized", async () => {
            mockVerifyAuthResult = null;
            const res = await POST(makeRequest({ location: { lat: 28, lng: 77 } }));
            expect(res.status).toBe(401);
            const body = await res.json();
            expect(body.error).toBe("Unauthorized access");
        });
    });

    describe("Validation", () => {
        it("returns 400 for invalid coordinates", async () => {
            const res = await POST(makeRequest({ location: { lat: "invalid" } }));
            expect(res.status).toBe(400);
            const body = await res.json();
            expect(body.error).toBe("Invalid request parameters");
        });
    });

    describe("Success", () => {
        it("returns 200 with mapped results including synthetic IDs", async () => {
            mockGoogleResponse(200, {
                results: [
                    {
                        place_id: "p1",
                        name: "Test School",
                        vicinity: "Test Area",
                        geometry: { location: { lat: 28.1, lng: 77.1 } }
                    },
                    {
                        // place_id missing
                        name: "Missing ID School",
                        geometry: { location: { lat: 28.2, lng: 77.2 } }
                    }
                ]
            });

            const res = await POST(makeRequest({ location: { lat: 28, lng: 77 } }));
            expect(res.status).toBe(200);
            const body = await res.json();
            expect(body.success).toBe(true);
            expect(body.data[0].id).toBe("p1");
            expect(body.data[1].id).toBe("synthetic-28-77-1");
            expect(body.data[1].name).toBe("Missing ID School");
        });

        it("calls Google API with correct parameters", async () => {
            mockGoogleResponse(200, { results: [] });
            await POST(makeRequest({ location: { lat: 10, lng: 20 }, radius: 5000, type: "test" }));
            
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("location=10,20"),
                expect.any(Object)
            );
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("radius=5000"),
                expect.any(Object)
            );
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("type=test"),
                expect.any(Object)
            );
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("key=test-server-key"),
                expect.any(Object)
            );
        });
    });

    describe("Error Handling", () => {
        it("returns 500 when server key is missing", async () => {
            delete process.env.GOOGLE_MAPS_SERVER_KEY;
            const res = await POST(makeRequest({ location: { lat: 28, lng: 77 } }));
            expect(res.status).toBe(500);
            const body = await res.json();
            expect(body.error).toBe("System configuration error");
        });

        it("returns 502 when Google API fails (upstream error)", async () => {
            mockGoogleResponse(500, {});
            const res = await POST(makeRequest({ location: { lat: 28, lng: 77 } }));
            expect(res.status).toBe(502);
            const body = await res.json();
            expect(body.error).toBe("Google Places API error");
        });
    });
});
