export {};
/**
 * Tests for /api/geocode route
 * @jest-environment node
 *
 * Covers:
 *  - 503 when GOOGLE_MAPS_SERVER_KEY is missing
 *  - 400 for invalid coordinates (out of range, missing, wrong type)
 *  - 200 with address on successful geocode
 *  - 200 with address: null when Google returns no results
 *  - 502 when Google API returns a non-200 status
 *  - 500 generic error on fetch failure
 */

// ── Global fetch mock ────────────────────────────────────────────────────────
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

// ── Helper ───────────────────────────────────────────────────────────────────
function makeRequest(body: unknown): Request {
    return new Request("http://localhost/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

function mockGoogleResponse(status: string, results: unknown[]) {
    mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status, results }),
    });
}

// ── Import route ──────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("@/app/api/geocode/route");

// ── Tests ────────────────────────────────────────────────────────────────────
describe("POST /api/geocode", () => {
    const ORIGINAL_ENV = process.env;

    beforeEach(() => {
        jest.clearAllMocks();
        process.env = { ...ORIGINAL_ENV, GOOGLE_MAPS_SERVER_KEY: "test-server-key" };
        mockVerifyAuthResult = { uid: "user-123" };
    });

    afterAll(() => {
        process.env = ORIGINAL_ENV;
    });

    // ── 401: Authentication ───────────────────────────────────────────────────
    describe("Authentication", () => {
        it("returns 401 when verifyAuth returns null (no token)", async () => {
            mockVerifyAuthResult = null;
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(res.status).toBe(401);
            const body = await res.json();
            expect(body.error).toBe("Unauthorized");
        });

        it("does NOT call Google API when unauthorized", async () => {
            mockVerifyAuthResult = null;
            await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(mockFetch).not.toHaveBeenCalled();
        });
    });

    // ── 503: missing server key ───────────────────────────────────────────────
    describe("Environment", () => {
        it("returns 503 when GOOGLE_MAPS_SERVER_KEY is not set", async () => {
            delete process.env.GOOGLE_MAPS_SERVER_KEY;
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(res.status).toBe(503);
            const body = await res.json();
            expect(body.error).toBe("Geocoding service unavailable");
        });

        it("does NOT call Google API when key is missing", async () => {
            delete process.env.GOOGLE_MAPS_SERVER_KEY;
            await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(mockFetch).not.toHaveBeenCalled();
        });
    });

    // ── 400: input validation ────────────────────────────────────────────────
    describe("Validation", () => {
        it("returns 400 for missing lat/lng", async () => {
            const res = await POST(makeRequest({}));
            expect(res.status).toBe(400);
            const body = await res.json();
            expect(body.error).toBe("Invalid coordinates");
            expect(body.details.lat).toBeDefined();
            expect(body.details.lng).toBeDefined();
        });

        it("returns 400 when lat is out of range (> 90)", async () => {
            const res = await POST(makeRequest({ lat: 91, lng: 77 }));
            expect(res.status).toBe(400);
        });

        it("returns 400 when lat is out of range (< -90)", async () => {
            const res = await POST(makeRequest({ lat: -91, lng: 77 }));
            expect(res.status).toBe(400);
        });

        it("returns 400 when lng is out of range (> 180)", async () => {
            const res = await POST(makeRequest({ lat: 28, lng: 181 }));
            expect(res.status).toBe(400);
        });

        it("returns 400 when lng is out of range (< -180)", async () => {
            const res = await POST(makeRequest({ lat: 28, lng: -181 }));
            expect(res.status).toBe(400);
        });

        it("returns 400 when lat/lng are strings instead of numbers", async () => {
            const res = await POST(makeRequest({ lat: "28.6", lng: "77.2" }));
            expect(res.status).toBe(400);
        });

        it("does NOT call Google API for invalid input", async () => {
            await POST(makeRequest({ lat: 999, lng: 999 }));
            expect(mockFetch).not.toHaveBeenCalled();
        });
    });

    // ── 200: success ──────────────────────────────────────────────────────────
    describe("Success", () => {
        it("returns 200 with formatted address when Google responds OK", async () => {
            mockGoogleResponse("OK", [
                { formatted_address: "Connaught Place, New Delhi, India" }
            ]);
            const res = await POST(makeRequest({ lat: 28.6315, lng: 77.2167 }));
            expect(res.status).toBe(200);
            const body = await res.json();
            expect(body.address).toBe("Connaught Place, New Delhi, India");
        });

        it("calls Google API with correct lat/lng and server key", async () => {
            mockGoogleResponse("OK", [{ formatted_address: "Test Address" }]);
            await POST(makeRequest({ lat: 12.9716, lng: 77.5946 }));
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("latlng=12.9716,77.5946"),
                expect.any(Object)
            );
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("key=test-server-key"),
                expect.any(Object)
            );
        });

        it("does NOT expose server key in the response body", async () => {
            mockGoogleResponse("OK", [{ formatted_address: "Some Address" }]);
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            const body = await res.json();
            expect(JSON.stringify(body)).not.toContain("test-server-key");
        });

        it("returns address: null when Google returns ZERO_RESULTS", async () => {
            mockGoogleResponse("ZERO_RESULTS", []);
            const res = await POST(makeRequest({ lat: 0, lng: 0 }));
            expect(res.status).toBe(200);
            const body = await res.json();
            expect(body.address).toBeNull();
        });

        it("returns address: null when results array is empty", async () => {
            mockGoogleResponse("OK", []);
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            const body = await res.json();
            expect(body.address).toBeNull();
        });
    });

    // ── 502: upstream error ───────────────────────────────────────────────────
    describe("Upstream errors", () => {
        it("returns 502 when Google API returns non-OK HTTP status", async () => {
            mockFetch.mockResolvedValueOnce({ ok: false, status: 403 });
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(res.status).toBe(502);
            const body = await res.json();
            expect(body.error).toBe("Geocoding failed");
        });
    });

    // ── 500: fetch throws ─────────────────────────────────────────────────────
    describe("Error handling", () => {
        it("returns generic 500 when fetch throws (network failure)", async () => {
            mockFetch.mockRejectedValueOnce(new Error("Network error — internal detail"));
            const res = await POST(makeRequest({ lat: 28.6, lng: 77.2 }));
            expect(res.status).toBe(500);
            const body = await res.json();
            // Must not leak internal error message
            expect(body.error).not.toContain("Network error");
            expect(body.error).toBe("An unexpected error occurred.");
        });
    });
});
