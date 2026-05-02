import { z } from "zod";

// Zod v4 compatible schema
export const chatInputSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(500, "Message is too long (max 500 chars)"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        parts: z.array(z.object({ text: z.string() })),
      })
    )
    .optional(),
  language: z.string().optional(),
});

export type ChatInput = z.infer<typeof chatInputSchema>;
