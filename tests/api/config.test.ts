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
