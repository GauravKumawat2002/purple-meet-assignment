import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePhone } from "../../src/feature/auth/utils/normalizePhone.utils";

test("SMS numbers keep their pasted country code and accept national formatting", () => {
	assert.equal(normalizePhone("+91 98765 43210", "+91"), "+919876543210");
	assert.equal(normalizePhone("00 44 7700 900123", "+91"), "+447700900123");
	assert.equal(normalizePhone("0 98765 43210", "+91"), "+919876543210");
	assert.equal(normalizePhone("(202) 555-0123", "+1"), "+12025550123");
	assert.equal(normalizePhone("2025550123 ext 4", "+1"), "");
	assert.equal(normalizePhone("(-)", "+91"), "");
});
