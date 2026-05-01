import { chatInputSchema } from "@/app/lib/validation";

describe("Chat Input Validation (Zod v4)", () => {
  it("should validate a correct message", () => {
    const result = chatInputSchema.safeParse({ message: "Hello" });
    expect(result.success).toBe(true);
  });

  it("should fail for empty message", () => {
    const result = chatInputSchema.safeParse({ message: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Message cannot be empty");
    }
  });

  it("should fail for message with only whitespace", () => {
    const result = chatInputSchema.safeParse({ message: "   " });
    expect(result.success).toBe(false);
  });

  it("should fail for very long message (>500 chars)", () => {
    const longMsg = "a".repeat(501);
    const result = chatInputSchema.safeParse({ message: longMsg });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toMatch(/too long/i);
    }
  });

  it("should pass with valid history array", () => {
    const result = chatInputSchema.safeParse({
      message: "Hello",
      history: [{ role: "user", parts: [{ text: "Hi" }] }],
    });
    expect(result.success).toBe(true);
  });

  it("should reject invalid role in history", () => {
    const result = chatInputSchema.safeParse({
      message: "Hello",
      history: [{ role: "admin", parts: [{ text: "Hi" }] }],
    });
    expect(result.success).toBe(false);
  });

  it("should accept message exactly at 500 chars", () => {
    const exactMsg = "a".repeat(500);
    const result = chatInputSchema.safeParse({ message: exactMsg });
    expect(result.success).toBe(true);
  });

  it("should accept optional history being absent", () => {
    const result = chatInputSchema.safeParse({ message: "Test" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.history).toBeUndefined();
    }
  });
});
