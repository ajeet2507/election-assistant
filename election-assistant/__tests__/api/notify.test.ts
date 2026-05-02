export {};
/**
 * Tests for /api/notify route
 * @jest-environment node
 *
 * Covers: 401 (no auth), 400 (validation), 200 (success + sanitization), 500 (safe error)
 */

// ── Mock state ─────────────────────────────────────────────────────────────────
let mockVerifyAuthResult: Record<string, unknown> | null = null;
let mockAddDocError: Error | null = null;
const mockAddDocId = "test-doc-id";

jest.mock("@/app/lib/serverAuth", () => ({
    verifyAuth: jest.fn(() => Promise.resolve(mockVerifyAuthResult)),
}));

jest.mock("@/app/lib/firebase", () => ({ db: {} }));

jest.mock("firebase/firestore", () => ({
    collection: jest.fn(() => ({})),
    addDoc: jest.fn(() => {
        if (mockAddDocError) throw mockAddDocError;
        return Promise.resolve({ id: mockAddDocId });
    }),
    Timestamp: { now: jest.fn(() => ({ seconds: 0, toMillis: () => 0 })) },
}));

jest.mock("@/app/lib/sanitization", () => ({
    sanitizeContent: jest.fn((s: string) => s.replace(/<[^>]*>/g, "").trim()),
}));

// NextResponse must return real Response-like objects in Node env
jest.mock("next/server", () => ({
    NextResponse: {
        json: jest.fn((body: unknown, init?: { status?: number }) => ({
            status: init?.status ?? 200,
            json: async () => body,
        })),
    },
}));

// ── Helper ────────────────────────────────────────────────────────────────────
function makeRequest(body: unknown, token?: string): Request {
    return new Request("http://localhost/api/notify", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
    });
}

// ── Import route once ─────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("@/app/api/notify/route");

// ── Tests ─────────────────────────────────────────────────────────────────────
describe("POST /api/notify", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockAddDocError = null;
        mockVerifyAuthResult = null;
        // Re-apply mock for sanitizeContent since clearAllMocks resets implementations
        const { sanitizeContent } = jest.requireMock("@/app/lib/sanitization");
        (sanitizeContent as jest.Mock).mockImplementation(
            (s: string) => s.replace(/<[^>]*>/g, "").trim()
        );
    });

    // ── 401 ──────────────────────────────────────────────────────────────────
    describe("Authentication", () => {
        it("returns 401 when verifyAuth returns null (no token)", async () => {
            mockVerifyAuthResult = null;
            const res = await POST(makeRequest({ title: "Test", description: "Body" }));
            expect(res.status).toBe(401);
            const body = await res.json();
            expect(body.error).toBe("Unauthorized");
        });

        it("returns 401 when token is invalid", async () => {
            mockVerifyAuthResult = null;
            const res = await POST(makeRequest(
                { title: "Test", description: "Body" },
                "bad-token"
            ));
            expect(res.status).toBe(401);
        });
    });

    // ── 400 ──────────────────────────────────────────────────────────────────
    describe("Validation", () => {
        beforeEach(() => { mockVerifyAuthResult = { uid: "user-123" }; });

        it("returns 400 when title is missing", async () => {
            const res = await POST(makeRequest({ description: "No title" }, "tok"));
            expect(res.status).toBe(400);
            const body = await res.json();
            expect(body.error).toBe("Validation failed");
            expect(body.details.title).toBeDefined();
        });

        it("returns 400 when description is missing", async () => {
            const res = await POST(makeRequest({ title: "Hello" }, "tok"));
            expect(res.status).toBe(400);
            const body = await res.json();
            expect(body.details.description).toBeDefined();
        });

        it("returns 400 when title exceeds 200 characters", async () => {
            const res = await POST(makeRequest({
                title: "A".repeat(201),
                description: "Valid",
            }, "tok"));
            expect(res.status).toBe(400);
        });

        it("returns 400 for invalid type enum value", async () => {
            const res = await POST(makeRequest({
                title: "Valid",
                description: "Valid body",
                type: "banana",
            }, "tok"));
            expect(res.status).toBe(400);
        });

        it("returns 400 for empty body {}", async () => {
            const res = await POST(makeRequest({}, "tok"));
            expect(res.status).toBe(400);
        });
    });

    // ── 200 ──────────────────────────────────────────────────────────────────
    describe("Success", () => {
        beforeEach(() => { mockVerifyAuthResult = { uid: "user-123" }; });

        it("returns 200 with document id on valid payload", async () => {
            const res = await POST(makeRequest({
                title: "Election Update",
                description: "Polling booths open at 7am.",
                type: "info",
            }, "tok"));
            expect(res.status).toBe(200);
            const body = await res.json();
            expect(body.success).toBe(true);
            expect(body.id).toBe(mockAddDocId);
        });

        it("defaults type to 'info' when not provided", async () => {
            const { addDoc } = jest.requireMock("firebase/firestore");
            await POST(makeRequest({ title: "No type", description: "test" }, "tok"));
            expect(addDoc).toHaveBeenCalledWith(
                expect.anything(),
                expect.objectContaining({ type: "info" })
            );
        });

        it("calls sanitizeContent on title and description", async () => {
            const { sanitizeContent } = jest.requireMock("@/app/lib/sanitization");
            await POST(makeRequest({
                title: "<script>xss</script>Title",
                description: "<b>Bold</b> update",
            }, "tok"));
            expect(sanitizeContent).toHaveBeenCalledTimes(2);
            expect(sanitizeContent).toHaveBeenCalledWith("<script>xss</script>Title");
            expect(sanitizeContent).toHaveBeenCalledWith("<b>Bold</b> update");
        });

        it("stores userId from verified token", async () => {
            const { addDoc } = jest.requireMock("firebase/firestore");
            await POST(makeRequest({ title: "Voter Alert", description: "Notice" }, "tok"));
            expect(addDoc).toHaveBeenCalledWith(
                expect.anything(),
                expect.objectContaining({ userId: "user-123" })
            );
        });
    });

    // ── 500 ──────────────────────────────────────────────────────────────────
    describe("Error handling", () => {
        beforeEach(() => { mockVerifyAuthResult = { uid: "user-123" }; });

        it("returns generic 500 — does NOT leak internal error details to client", async () => {
            mockAddDocError = new Error("Firestore quota exceeded — internal detail");
            const res = await POST(makeRequest({ title: "Valid", description: "Valid" }, "tok"));
            expect(res.status).toBe(500);
            const body = await res.json();
            expect(body.error).not.toContain("quota");
            expect(body.error).not.toContain("Firestore");
            expect(body.error).toBe("An unexpected error occurred. Please try again.");
        });
    });
});
