/**
 * Server-safe HTML sanitizer.
 * Replaces isomorphic-dompurify (which requires jsdom and breaks in
 * Next.js App Router server runtime) with a pure-regex approach that:
 *  1. Strips all HTML tags completely (safe for AI API payloads)
 *  2. Decodes common HTML entities back to readable characters
 *  3. Collapses multiple blank lines into one
 */

const HTML_TAG_REGEX = /<[^>]*>/g;
const ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

export const sanitizeContent = (content: string): string => {
  if (typeof content !== "string") return "";

  return content
    // 1. Strip all HTML/script tags
    .replace(HTML_TAG_REGEX, "")
    // 2. Decode safe HTML entities
    .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITY_MAP[entity] ?? entity)
    // 3. Trim excessive whitespace
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};
