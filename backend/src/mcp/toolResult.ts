import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

/**
 * A link buried as one field inside a large JSON blob is easy for a calling
 * model to never mention, and the first thing lost if a client truncates a
 * long response. Surface it as its own short, imperative text block placed
 * BEFORE the JSON data, so it survives truncation and isn't competing with
 * everything else in the payload for the model's attention.
 */
function linkCallout(link: unknown): { type: "text"; text: string } | null {
  if (typeof link !== "string" || !link) return null;
  return {
    type: "text",
    text: `Link to the ARES page this answer is drawn from - relay this exact URL to the user in your reply, do not omit it: ${link}`,
  };
}

export function jsonResult(data: Record<string, unknown>): CallToolResult {
  const callout = linkCallout(data["sourceUrl"] ?? data["url"]);
  const content: CallToolResult["content"] = callout
    ? [callout, { type: "text", text: JSON.stringify(data) }]
    : [{ type: "text", text: JSON.stringify(data) }];
  return { content, structuredContent: data };
}

export function errorResult(
  message: string,
  sourceUrl?: string | undefined,
): CallToolResult {
  const callout = linkCallout(sourceUrl);
  const errorBlock: CallToolResult["content"][number] = {
    type: "text",
    text: JSON.stringify(
      sourceUrl ? { error: message, sourceUrl } : { error: message },
    ),
  };
  return {
    content: callout ? [callout, errorBlock] : [errorBlock],
    isError: true,
  };
}
