import { codeSchema, phoneSchema } from "@/feature/auth/schemas/auth.schema";

/** Uses Twilio Verify to issue and redeem SMS codes without exposing provider errors or credentials. */
export function createTwilioVerify(accountSid: string, authToken: string, serviceSid: string) {
  const origin = "https://verify.twilio.com/v2/Services/" + serviceSid;
  const authorization = "Basic " + Buffer.from(accountSid + ":" + authToken).toString("base64");

  /** Posts form parameters to the configured Verify service with a bounded request time. */
  function post(operation: "Verifications" | "VerificationCheck", fields: Record<string, string>) {
    return fetch(origin + "/" + operation, {
      method: "POST",
      headers: { Authorization: authorization },
      body: new URLSearchParams(fields),
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });
  }

  return {
    /** Requests a code generated and delivered by Twilio. */
    async send(phone: string) {
      const recipient = phoneSchema.parse(phone);
      const response = await post("Verifications", { To: recipient, Channel: "sms" });
      if (!response.ok) throw new Error("SMS delivery failed.");
    },

    /** Accepts a code only if Twilio marks the verification approved. */
    async check(phone: string, code: string) {
      const recipient = phoneSchema.safeParse(phone);
      if (!recipient.success || !codeSchema.safeParse(code).success) return false;
      const response = await post("VerificationCheck", { To: recipient.data, Code: code });
      if (response.status === 400 || response.status === 404) return false;
      if (!response.ok) throw new Error("SMS verification unavailable.");
      const result = await response.json() as { status?: string };
      return result.status === "approved";
    },
  };
}
