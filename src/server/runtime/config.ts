import { z } from "zod";

const runtimeSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(?:ql)?$/ }),
  APP_ORIGIN: z.url({ protocol: /^https?$/ }),
  CREATORS_WEB_ORIGIN: z.url({ protocol: /^https$/ }).optional(),
  BETTER_AUTH_SECRET: z.string().min(32),
  AUTH_DEV_DELIVERY: z.enum(["true", "false"]).default("false"),
  AUTH_REQUIRE_EMAIL_VERIFICATION: z.enum(["true", "false"]).default("true"),
  AUTH_TRUSTED_IP_HEADER: z.string().regex(/^[a-z][a-z0-9-]*$/).optional(),
  SMTP_URL: z.url({ protocol: /^smtps?$/ }).optional(),
  SMTP_FROM: z.email().optional(),
  SMTP_TEST_RECIPIENT: z.email().optional(),
  TWILIO_ACCOUNT_SID: z.string().regex(/^AC[a-fA-F0-9]{32}$/).optional(),
  TWILIO_AUTH_TOKEN: z.string().min(16).optional(),
  TWILIO_FROM: z.e164().optional(),
  TWILIO_VERIFY_SERVICE_SID: z.string().regex(/^VA[a-fA-F0-9]{32}$/).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  APPLE_CLIENT_ID: z.string().min(1).optional(),
  APPLE_CLIENT_SECRET: z.string().min(1).optional(),
});

export class ConfigurationError extends Error {}

export type RuntimeConfig = ReturnType<typeof readRuntimeConfig>;

/** Validates private runtime settings on first use and fails closed for unsafe production values. */
export function readRuntimeConfig(env: NodeJS.ProcessEnv = process.env) {
  const parsed = runtimeSchema.safeParse(env);
  if (!parsed.success) {
    throw new ConfigurationError("Invalid runtime settings: " + parsed.error.issues.map((issue) => issue.path.join(".")).join(", "));
  }
  const settings = parsed.data;
  const origin = new URL(settings.APP_ORIGIN);
  const web = settings.CREATORS_WEB_ORIGIN;
  if (web && new URL(web).origin !== web) {
    throw new ConfigurationError("CREATORS_WEB_ORIGIN must be a bare HTTPS origin.");
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
  const production = env.NODE_ENV === "production";
  const devDelivery = settings.AUTH_DEV_DELIVERY === "true";
  const verifyEmail = settings.AUTH_REQUIRE_EMAIL_VERIFICATION === "true";
  const smtpReady = Boolean(settings.SMTP_URL && settings.SMTP_FROM);
  const phoneReady = Boolean(settings.TWILIO_ACCOUNT_SID && settings.TWILIO_AUTH_TOKEN &&
    (settings.TWILIO_FROM || settings.TWILIO_VERIFY_SERVICE_SID));
  const phoneConfigured = Boolean(settings.TWILIO_ACCOUNT_SID || settings.TWILIO_AUTH_TOKEN ||
    settings.TWILIO_FROM || settings.TWILIO_VERIFY_SERVICE_SID);
  const googleReady = Boolean(settings.GOOGLE_CLIENT_ID && settings.GOOGLE_CLIENT_SECRET);
  const appleReady = Boolean(settings.APPLE_CLIENT_ID && settings.APPLE_CLIENT_SECRET);

  if (origin.pathname !== "/" || origin.search || origin.hash || origin.username || origin.password) {
    throw new ConfigurationError("APP_ORIGIN must be an origin without a path, credentials or query.");
  }
  if (!local && origin.protocol !== "https:") throw new ConfigurationError("Use HTTPS for a non-loopback APP_ORIGIN.");
  if (devDelivery && (production || !local)) throw new ConfigurationError("Console delivery requires a local development server.");
  if (production && !verifyEmail) throw new ConfigurationError("Production requires verified email accounts.");
  if (verifyEmail && !smtpReady && !devDelivery) throw new ConfigurationError("Email verification needs SMTP or local console delivery.");
  if (production && !local && !settings.AUTH_TRUSTED_IP_HEADER) throw new ConfigurationError("Configure the trusted proxy's client IP header.");
  if (Boolean(settings.SMTP_URL || settings.SMTP_FROM) !== smtpReady) {
    throw new ConfigurationError("Complete or remove the SMTP configuration.");
  }
  const incompleteProviders = [
    phoneConfigured && !phoneReady ? "Twilio" : null,
    (settings.GOOGLE_CLIENT_ID || settings.GOOGLE_CLIENT_SECRET) && !googleReady ? "Google" : null,
    (settings.APPLE_CLIENT_ID || settings.APPLE_CLIENT_SECRET) && !appleReady ? "Apple" : null,
  ].filter(Boolean);
  if (incompleteProviders.length) {
    console.warn("[auth] Optional providers with incomplete settings:", incompleteProviders.join(", "));
  }

  return {
    ...settings,
    testMailRecipient: !devDelivery && settings.SMTP_FROM?.toLowerCase().endsWith("@resend.dev")
      ? settings.SMTP_TEST_RECIPIENT?.toLowerCase()
      : undefined,
    origin: origin.origin,
    webOrigins: web ? [origin.origin, web] : [origin.origin],
    secureCookies: origin.protocol === "https:",
    devDelivery,
    capabilities: {
      phone: phoneReady || devDelivery,
      google: googleReady,
      apple: appleReady,
      recovery: smtpReady || devDelivery,
      emailVerification: verifyEmail,
    },
  };
}
