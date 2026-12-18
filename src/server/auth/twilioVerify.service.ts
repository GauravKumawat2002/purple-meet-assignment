import { APIError } from "better-auth/api";
import { codeSchema, phoneSchema } from "@/feature/auth/schemas/auth.schema";

const attemptId = /^VL[a-f0-9]{32}$/i;
const messageStates = new Set(["queued", "accepted", "scheduled", "sending", "sent", "delivered", "undelivered", "failed", "canceled", "read"]);

/** Uses Twilio Verify to issue and redeem SMS codes without exposing provider errors or credentials. */
export function createTwilioVerify(accountSid: string, authToken: string, serviceSid: string) {
  const origin = "https://verify.twilio.com/v2/Services/" + serviceSid;
  const authorization = "Basic " + Buffer.from(accountSid + ":" + authToken).toString("base64");

  /** Posts form parameters to the configured Verify service with a bounded request time. */
  async function post(operation: "Verifications" | "VerificationCheck", fields: Record<string, string>) {
    try {
      return await fetch(origin + "/" + operation, {
        method: "POST",
        headers: { Authorization: authorization },
        body: new URLSearchParams(fields),
        redirect: "error",
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      console.warn("[twilio-verify] request failed", { operation });
      throw new APIError("SERVICE_UNAVAILABLE", { code: "SMS_UNAVAILABLE", message: "SMS verification unavailable." });
    }
  }

  /** Records allowlisted provider diagnostics and returns only user-safe errors. */
  async function providerRejection(operation: "start" | "check", response: Response) {
    const body = await response.json().catch(() => null) as { code?: unknown } | null;
    const code = typeof body?.code === "number" ? body.code : undefined;
    console.warn("[twilio-verify] request rejected", { operation, status: response.status, code });
    if (response.status === 429 || code === 60245) {
      return new APIError("TOO_MANY_REQUESTS", { code: "SMS_RATE_LIMITED", message: "SMS request limit reached." });
    }
    if (operation === "start" && code === 21608) {
      return new APIError("BAD_REQUEST", {
        code: "SMS_DELIVERY_RESTRICTED",
        message: "This demo can only text approved test numbers. Try Google or email instead.",
      });
    }
    return new APIError("SERVICE_UNAVAILABLE", { code: "SMS_UNAVAILABLE", message: "SMS verification unavailable." });
  }

  return {
    /** Returns the latest attempt ID for a separate delivery check after Twilio accepts the SMS. */
    async send(phone: string) {
      const recipient = phoneSchema.parse(phone);
      const response = await post("Verifications", { To: recipient, Channel: "sms" });
      if (!response.ok) throw await providerRejection("start", response);
      const result = await response.json() as {
        sid?: string;
        status?: string;
        send_code_attempts?: { attempt_sid?: string }[];
      };
      if (result.status !== "pending") {
        throw new APIError("SERVICE_UNAVAILABLE", { code: "SMS_UNAVAILABLE", message: "SMS verification unavailable." });
      }
      if (typeof result.sid === "string" && /^VE[a-f0-9]{32}$/i.test(result.sid)) {
        console.info("[twilio-verify] request pending", result.sid);
      }
      const latest = Array.isArray(result.send_code_attempts) ? result.send_code_attempts.at(-1)?.attempt_sid : undefined;
      return typeof latest === "string" && attemptId.test(latest) ? latest : undefined;
    },

    /** Logs only carrier status and numeric errors. The delivery status never authorizes a session. */
    async reportDelivery(attempt: string) {
      if (!attemptId.test(attempt)) return;
      try {
        const response = await fetch("https://verify.twilio.com/v2/Attempts/" + attempt, {
          headers: { Authorization: authorization },
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(5_000),
        });
        if (!response.ok) {
          console.warn("[twilio-verify] delivery lookup unavailable", response.status);
          return;
        }
        const result = await response.json() as {
          channel_data?: { message_status?: string; error_code?: string | number };
        };
        const status = result.channel_data?.message_status;
        const code = String(result.channel_data?.error_code ?? "");
        console.info("[twilio-verify] SMS delivery", {
          status: status && messageStates.has(status) ? status : "unknown",
          code: /^\d{5}$/.test(code) ? code : undefined,
        });
      } catch {
        console.warn("[twilio-verify] delivery lookup unavailable");
      }
    },

    /** Accepts a code only if Twilio marks the verification approved. */
    async check(phone: string, code: string) {
      const recipient = phoneSchema.safeParse(phone);
      if (!recipient.success || !codeSchema.safeParse(code).success) return false;
      const response = await post("VerificationCheck", { To: recipient.data, Code: code });
      if (response.status === 400 || response.status === 404) return false;
      if (!response.ok) throw await providerRejection("check", response);
      const result = await response.json() as { status?: string };
      return result.status === "approved";
    },
  };
}
