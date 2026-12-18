import { createHmac } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { after } from "next/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";
import { phoneSchema } from "@/feature/auth/schemas/auth.schema";
import { databaseSchema, type Database } from "../db/database";
import type { RuntimeConfig } from "../runtime/config";
import { createAuthDelivery } from "./authDelivery.service";
import { createTwilioVerify } from "./twilioVerify.service";

export const minimumPasswordLength = 15;
export const maximumPasswordLength = 128;

/** Configures verified identities, persisted sessions and optional delivery providers. */
export function createAuth(config: RuntimeConfig, db: Database) {
  const delivery = createAuthDelivery(config);
  const { TWILIO_ACCOUNT_SID: accountSid, TWILIO_AUTH_TOKEN: authToken, TWILIO_VERIFY_SERVICE_SID: serviceSid } = config;
  const verify = !config.devDelivery && accountSid && authToken && serviceSid
    ? createTwilioVerify(accountSid, authToken, serviceSid)
    : undefined;
  return betterAuth({
    appName: "Creators.app",
    baseURL: config.origin,
    secret: config.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "pg", schema: databaseSchema }),
    trustedOrigins: config.capabilities.apple ? [config.origin, "https://appleid.apple.com"] : [config.origin],
    disabledPaths: ["/phone-number/request-password-reset", "/phone-number/reset-password"],
    advanced: {
      useSecureCookies: config.secureCookies,
      ipAddress: { ipAddressHeaders: config.AUTH_TRUSTED_IP_HEADER ? [config.AUTH_TRUSTED_IP_HEADER] : [] },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 120,
      customRules: {
        "/sign-in/email": { window: 60, max: 12 },
        "/sign-up/email": { window: 60, max: 12 },
        "/request-password-reset": { window: 60, max: 5 },
        "/phone-number/send-otp": { window: 60, max: 5 },
        "/phone-number/verify": { window: 60, max: 12 },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    account: { encryptOAuthTokens: true },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: minimumPasswordLength,
      maxPasswordLength: maximumPasswordLength,
      requireEmailVerification: config.capabilities.emailVerification,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 60 * 20,
      sendResetPassword: config.capabilities.recovery ? ({ user, url }) => delivery.email({ recipient: user.email, url, purpose: "reset" }) : undefined,
    },
    emailVerification: {
      sendOnSignUp: config.capabilities.emailVerification,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 30,
      sendVerificationEmail: config.capabilities.emailVerification ? ({ user, url }) => delivery.email({ recipient: user.email, url, purpose: "verification" }) : undefined,
    },
    socialProviders: {
      google: config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET ? { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET } : undefined,
      apple: config.APPLE_CLIENT_ID && config.APPLE_CLIENT_SECRET ? { clientId: config.APPLE_CLIENT_ID, clientSecret: config.APPLE_CLIENT_SECRET } : undefined,
    },
    plugins: config.capabilities.phone ? [
      phoneNumber({
        otpLength: 6,
        expiresIn: 5 * 60,
        allowedAttempts: 4,
        phoneNumberValidator: (phone) => phoneSchema.safeParse(phone).success,
        /** Request one SMS and check its delivery after returning the sign-in response. */
        async sendOTP({ phoneNumber: phone, code }) {
          if (!verify) return delivery.sms(phone, code);
          const attempt = await verify.send(phone);
          if (attempt) after(async () => {
            await delay(12_000);
            await verify.reportDelivery(attempt);
          });
        },
        verifyOTP: verify ? ({ phoneNumber: phone, code }) => verify.check(phone, code) : undefined,
        signUpOnVerification: {
          /** Derives a non-routable account email without exposing the verified phone number. */
          getTempEmail: (phone) => createHmac("sha256", config.BETTER_AUTH_SECRET).update(phone).digest("hex").slice(0, 48) + "@phone.invalid",
          getTempName: () => "Creator",
        },
      }),
    ] : [],
  });
}
