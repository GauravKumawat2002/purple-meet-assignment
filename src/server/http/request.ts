import type { z } from "zod";
import { ApiError } from "./apiError";

/** Accept writes only from configured first-party sites, including the web deployment's same-origin API proxy. */
export function requireSameOrigin(request: Request, origins: readonly string[]) {
  if (!origins.includes(request.headers.get("origin") ?? "") || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new ApiError(403, "INVALID_ORIGIN", "Request origin is not allowed.");
  }
}

/** Reads at most maxBytes bytes and rejects invalid UTF-8 and oversized streamed bodies. */
export async function readBody(request: Request, maxBytes: number): Promise<string> {
  const declared = Number(request.headers.get("content-length"));
  if (declared > maxBytes) throw new ApiError(413, "BODY_TOO_LARGE", "The request is too large.");
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0;
  let result = "";
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) return result + decoder.decode();
      total += next.value.byteLength;
      if (total > maxBytes) throw new ApiError(413, "BODY_TOO_LARGE", "The request is too large.");
      result += decoder.decode(next.value, { stream: true });
    }
  } catch (error) {
    void reader.cancel().catch(() => {});
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "INVALID_BODY", "The request body could not be read.");
  } finally {
    reader.releaseLock();
  }
}

/** Parses a bounded JSON body without accepting form or text coercion. */
export async function readJson(request: Request, maxBytes = 16_384): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    throw new ApiError(415, "UNSUPPORTED_CONTENT_TYPE", "Use application/json.");
  }
  const body = await readBody(request, maxBytes);
  try {
    return JSON.parse(body);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Enter valid JSON.");
  }
}

/** Validates a value and returns the first error for each invalid field. */
export function parseSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (parsed.success) return parsed.data;
  const fields: Record<string, string> = Object.create(null);
  for (const issue of parsed.error.issues) {
    const key = issue.path.join(".") || "_";
    fields[key] ??= issue.message;
  }
  throw new ApiError(422, "VALIDATION_FAILED", "Check the input and try again.", fields);
}
