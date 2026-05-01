import { POST } from "@/app/api/chat/route";
import * as serverAuth from "@/app/lib/serverAuth";

// Mock global fetch
global.fetch = jest.fn();

// Mock the auth verifier
jest.mock("@/app/lib/serverAuth", () => ({
  verifyAuth: jest.fn(),
}));

// Mock NextResponse to avoid jsdom Request conflicts
jest.mock("next/server", () => {
  return {
    NextResponse: {
      json: (body: any, init?: any) => {
        return {
          status: init?.status || 200,
          json: async () => body
        };
      }
    }
  };
});

describe("Chat API Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GEMINI_API_KEY = "test-key";
  });

  const createMockRequest = (body: any, headers: Record<string, string> = {}) => {
    return {
      json: async () => body,
      headers: {
        get: (key: string) => headers[key] || null
      }
    } as unknown as Request;
  };

  it("should reject requests without a valid auth token", async () => {
    (serverAuth.verifyAuth as jest.Mock).mockResolvedValueOnce(null);

    const req = createMockRequest({ message: "Hello AI" });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe("Unauthorized access");
  });

  it("should return a successful response with valid auth and input", async () => {
    (serverAuth.verifyAuth as jest.Mock).mockResolvedValueOnce({ uid: "user123" });
    
    const mockResponse = {
      candidates: [{
        content: { parts: [{ text: "Mock AI response" }] }
      }]
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const req = createMockRequest(
      { message: "Hello AI" }, 
      { "Authorization": "Bearer fake-token" }
    );

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.text).toBe("Mock AI response");
  });

  it("should handle validation errors for long input", async () => {
    (serverAuth.verifyAuth as jest.Mock).mockResolvedValueOnce({ uid: "user123" });
    
    const longMsg = "a".repeat(501);
    const req = createMockRequest(
      { message: longMsg }, 
      { "Authorization": "Bearer fake-token" }
    );

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toMatch(/too long/);
  });

  it("should handle Gemini API failures gracefully", async () => {
    (serverAuth.verifyAuth as jest.Mock).mockResolvedValueOnce({ uid: "user123" });
    
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: "API Failure" }),
    });

    const req = createMockRequest(
      { message: "Hello AI" }, 
      { "Authorization": "Bearer fake-token" }
    );

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data.error).toBe("AI service is temporarily unavailable");
  });
});
