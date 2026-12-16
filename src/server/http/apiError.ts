import type { ApiFailure } from "@/types/api.types";
import { ConfigurationError } from "../runtime/config";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Returns the JSON response contract with safe headers for private or mutable data. */
export function apiJson<T>(data: T, status = 200) {
  return Response.json({ data }, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

/** Converts a route failure to a stable, non-sensitive response and logs a correlation ID. */
export function apiFailure(error: unknown) {
  const requestId = crypto.randomUUID();
  const known = error instanceof ApiError;
  const unavailable = error instanceof ConfigurationError;
  if (!known) console.error("[api]", requestId, unavailable ? error.message : "Unhandled server error");
  const failure: ApiFailure = { error: {
    code: known ? error.code : unavailable ? "UNAVAILABLE" : "INTERNAL_ERROR",
    message: known ? error.message : unavailable ? "The server is not configured yet." : "Something went wrong. Try again.",
    ...(known && error.fields ? { fields: error.fields } : {}),
    requestId,
  } };
  return Response.json(failure, {
    status: known ? error.status : unavailable ? 503 : 500,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
