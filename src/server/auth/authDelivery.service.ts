import nodemailer from "nodemailer";
import type { RuntimeConfig } from "../runtime/config";

type Email = { recipient: string; url: string; purpose: "verification" | "reset" };

/** Creates server-only SMTP and SMS delivery callbacks for Better Auth. */
export function createAuthDelivery(config: RuntimeConfig) {
  const server = config.SMTP_URL ? new URL(config.SMTP_URL) : undefined;
  const transporter = server ? nodemailer.createTransport({
    host: server.hostname,
    port: Number(server.port || (server.protocol === "smtps:" ? 465 : 587)),
    secure: server.protocol === "smtps:",
    requireTLS: server.protocol === "smtp:",
    auth: server.username ? { user: decodeURIComponent(server.username), pass: decodeURIComponent(server.password) } : undefined,
    connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 12_000,
  }) : undefined;

  /** Sends an authentication link without embedding user-provided HTML. */
  async function email({ recipient, url, purpose }: Email) {
    if (recipient.endsWith("@phone.invalid")) return;
    if (config.devDelivery) {
      console.info("[local-auth] " + purpose + " " + recipient + " " + url);
      return;
    }
    if (!transporter || !config.SMTP_FROM) throw new Error("Email delivery unavailable.");
    await transporter.sendMail({
      from: config.SMTP_FROM,
      to: recipient,
      subject: purpose === "reset" ? "Reset your Creators.app password" : "Verify your Creators.app email",
      text: "Open this time-limited Creators.app link: " + url,
    });
  }

  /** Delivers a six-digit code through the configured SMS sender. */
  async function sms(recipient: string, code: string) {
    if (config.devDelivery) {
      console.info("[local-auth] otp " + recipient + " " + code);
      return;
    }
    const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM: sender } = config;
    if (!sid || !token || !sender) throw new Error("SMS delivery unavailable.");
    const response = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + sid + "/Messages.json", {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(sid + ":" + token).toString("base64") },
      body: new URLSearchParams({ To: recipient, From: sender, Body: "Your Creators.app verification code is " + code + "." }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error("SMS delivery failed.");
  }

  return { email, sms };
}
