import assert from "node:assert/strict";
import { test } from "node:test";
import { createTwilioVerify } from "../../src/server/auth/twilioVerify.service";

test("Twilio Verify issues SMS and accepts only an approved verification", async (context) => {
  const accountSid = "AC" + "a".repeat(32);
  const serviceSid = "VA" + "b".repeat(32);
  const phone = "+12025550123";
  const responses = [
    Response.json({ status: "pending" }, { status: 201 }),
    Response.json({ status: "pending" }),
    Response.json({ status: "approved" }),
    new Response(null, { status: 404 }),
    Response.json({ code: 60202 }, { status: 429 }),
    Response.json({ code: 60245 }, { status: 400 }),
    Response.json({ code: 20003, message: "provider-only details" }, { status: 401 }),
  ];
  const requests = context.mock.method(globalThis, "fetch", async () => {
    const response = responses.shift();
    assert.ok(response, "unexpected provider request");
    return response;
  });
  const service = createTwilioVerify(accountSid, "test-secret", serviceSid);

  await service.send(phone);
  const [sendUrl, sendRequest] = requests.mock.calls[0].arguments;
  assert.equal(sendUrl, "https://verify.twilio.com/v2/Services/" + serviceSid + "/Verifications");
  assert.deepEqual(Object.fromEntries(sendRequest?.body as URLSearchParams), { To: phone, Channel: "sms" });
  assert.equal(sendRequest?.redirect, "error");
  assert.equal(new Headers(sendRequest?.headers).get("Authorization"), "Basic " + Buffer.from(accountSid + ":test-secret").toString("base64"));

  assert.equal(await service.check(phone, "abc"), false);
  assert.equal(requests.mock.callCount(), 1);
  assert.equal(await service.check(phone, "123456"), false);
  const [checkUrl, checkRequest] = requests.mock.calls[1].arguments;
  assert.equal(checkUrl, "https://verify.twilio.com/v2/Services/" + serviceSid + "/VerificationCheck");
  assert.deepEqual(Object.fromEntries(checkRequest?.body as URLSearchParams), { To: phone, Code: "123456" });
  assert.equal(await service.check(phone, "123456"), true);
  assert.equal(await service.check(phone, "123456"), false);
  await assert.rejects(service.check(phone, "123456"), { statusCode: 429, message: "SMS request limit reached." });
  await assert.rejects(service.send(phone), { statusCode: 429, message: "SMS request limit reached." });
  await assert.rejects(service.send(phone), { statusCode: 503, message: "SMS verification unavailable." });
});

test("unverified trial recipients get a usable fallback without exposing provider details", async (context) => {
  const phone = "+12025550123";
  const warn = context.mock.method(console, "warn", () => {});
  context.mock.method(globalThis, "fetch", async () => Response.json({
    code: 21608, message: "Private details about " + phone,
  }, { status: 400 }));
  const service = createTwilioVerify("AC" + "a".repeat(32), "test-secret", "VA" + "b".repeat(32));
  await assert.rejects(service.send(phone), {
    statusCode: 400,
    body: {
      code: "SMS_DELIVERY_RESTRICTED",
      message: "This demo can only text approved test numbers. Try Google or email instead.",
    },
  });
  assert.equal(JSON.stringify(warn.mock.calls.map(call => call.arguments)).includes(phone), false);
});
