import assert from "node:assert/strict";
import { test } from "node:test";
import { readRuntimeConfig } from "../../src/server/runtime/config";

test("incomplete optional sign-in providers preserve verified email auth", (context) => {
	const warn = context.mock.method(console, "warn", () => {});
	const config = readRuntimeConfig({
		NODE_ENV: "production",
		DATABASE_URL: "postgresql://localhost/example",
		APP_ORIGIN: "https://creators.example.com",
		BETTER_AUTH_SECRET: "development-example-secret-value",
		AUTH_TRUSTED_IP_HEADER: "x-forwarded-for",
		SMTP_URL: "smtps://mail.example.com",
		SMTP_FROM: "accounts@example.com",
		TWILIO_ACCOUNT_SID: "AC" + "a".repeat(32),
		GOOGLE_CLIENT_ID: "incomplete-google-client",
	});

	assert.equal(config.capabilities.emailVerification, true);
	assert.equal(config.capabilities.recovery, true);
	assert.equal(config.capabilities.phone, false);
	assert.equal(config.capabilities.google, false);
	assert.equal(warn.mock.callCount(), 1);
	assert.match(String(warn.mock.calls[0].arguments[1]), /Twilio, Google/);
});

test("the sandbox recipient is private and never limits normal SMTP senders", () => {
	const env = {
		NODE_ENV: "production",
		DATABASE_URL: "postgresql://localhost/example",
		APP_ORIGIN: "https://creators.example.com",
		BETTER_AUTH_SECRET: "development-example-secret-value",
		AUTH_TRUSTED_IP_HEADER: "x-forwarded-for",
		SMTP_URL: "smtps://smtp.resend.com",
		SMTP_FROM: "onboarding@resend.dev",
		SMTP_TEST_RECIPIENT: "Owner@example.com",
	} as const;
	const config = readRuntimeConfig(env);
	assert.equal(config.testMailRecipient, "owner@example.com");
	assert.equal(JSON.stringify(config.capabilities).includes("owner@example.com"), false);
	assert.equal(readRuntimeConfig({ ...env, SMTP_FROM: "accounts@example.com" }).testMailRecipient, undefined);
});
