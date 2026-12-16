import axios from "axios";
import { z } from "zod";

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

const failureSchema = z.object({ code: z.string().optional(), message: z.string().optional(), fields: z.record(z.string(), z.string()).optional() });
export const apiClient = axios.create({
  baseURL: "/",
  allowAbsoluteUrls: false,
  timeout: 12_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(undefined, (cause: unknown) => {
  if (!axios.isAxiosError(cause) || axios.isCancel(cause)) return Promise.reject(cause);
  const raw: unknown = cause.response?.data;
  const body = typeof raw === "object" && raw !== null ? ("error" in raw ? raw.error : raw) : null;
  const parsed = failureSchema.safeParse(body);
  const status = cause.response?.status ?? 0;
  const failure = parsed.success && status < 500 ? parsed.data : undefined;
  return Promise.reject(new ApiClientError(
    status,
    failure?.code ?? "REQUEST_FAILED",
    failure?.message ?? "Couldn’t connect. Please try again.",
    failure?.fields,
  ));
});
