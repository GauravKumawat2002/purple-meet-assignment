import { strict as assert } from "node:assert";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { after, test } from "node:test";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import sharp from "sharp";
import { openDatabase } from "../../src/server/db/database";
import { user } from "../../src/server/db/auth.schema";
import { booking } from "../../src/server/db/platform.schema";
import type { AvailabilityResponse, BookingSummary, CreatorProfile, GuestBookingRequest } from "../../src/types/api.types";

const origin = process.env.TEST_API_ORIGIN;
const databaseUrl = process.env.TEST_DATABASE_URL;
const logPath = process.env.TEST_AUTH_LOG;
if (!origin || !databaseUrl || !logPath) throw new Error("Set TEST_API_ORIGIN, TEST_DATABASE_URL and TEST_AUTH_LOG for the local API integration tests.");

const originUrl = new URL(origin);
const pgUrl = new URL(databaseUrl);
if (!["localhost", "127.0.0.1"].includes(originUrl.hostname) ||
    !["localhost", "127.0.0.1"].includes(pgUrl.hostname) ||
    !pgUrl.pathname.endsWith("_test")) {
  throw new Error("Integration tests require a loopback server and a PostgreSQL database ending in _test.");
}

const database = openDatabase(databaseUrl);
const runId = randomBytes(5).toString("hex");
const testPassword = "Correct creator passphrase " + runId;
type Jar = Map<string, string>;
type Options = { status?: number; method?: string; body?: unknown; jar?: Jar; headers?: Record<string, string> };
type Api<T> = { data: T; error?: { code: string; message: string } };
const createdUserIds = new Set<string>();

/** Executes a request and captures server cookies without printing credentials. */
async function call<T = unknown>(path: string, options: Options = {}) {
  const method = options.method ?? "GET";
  const headers = new Headers(options.headers);
  if (method !== "GET" && !headers.has("origin")) headers.set("Origin", originUrl.origin);
  if (options.body !== undefined && !headers.has("content-type")) headers.set("Content-Type", "application/json");
  if (options.jar?.size) headers.set("Cookie", [...options.jar].map(([key, value]) => key + "=" + value).join("; "));
  const response = await fetch(new URL(path, originUrl), {
    method, headers, redirect: "manual", signal: AbortSignal.timeout(12_000),
    ...(options.body !== undefined ? { body: typeof options.body === "string" ? options.body : JSON.stringify(options.body) } : {}),
  });
  for (const setCookie of response.headers.getSetCookie()) {
    const [cookie] = setCookie.split(";");
    const delim = cookie.indexOf("=");
    if (options.jar && delim >= 0) {
      const key = cookie.slice(0, delim);
      if (/\bMax-Age=0\b/i.test(setCookie)) options.jar.delete(key);
      else options.jar.set(key, cookie.slice(delim + 1));
    }
  }
  const payload = await response.text();
  let json: T;
  try { json = JSON.parse(payload) as T; } catch { json = null as T; }
  const failure = json && typeof json === "object" && "error" in json ? json.error : undefined;
  const code = failure && typeof failure === "object" && "code" in failure ? String(failure.code) : "";
  assert.equal(response.status, options.status ?? 200, method + " " + path.split("?")[0] + " " + code);
  return { json, headers: response.headers };
}

/** Reads an identity message emitted by the test server's loopback-only delivery transport. */
async function delivery(kind: "verification" | "reset" | "otp", address: string) {
  const marker = "[local-auth] " + kind + " " + address + " ";
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const log = await readFile(logPath!, "utf8").catch(() => "");
    const last = log.lastIndexOf(marker);
    if (last >= 0) {
      const message = log.slice(last + marker.length);
      return (kind === "otp" ? message.match(/^\d{6}/) : message.match(/^[^\s"'}]+/))?.[0] ?? "";
    }
    await delay(120);
  }
  throw new Error("No local " + kind + " delivery was observed.");
}

/** Registers a unique test account, verifies its email and returns an authenticated cookie jar. */
async function createAccount(label: string) {
  const email = label + "-" + runId + "@example.com";
  const jar: Jar = new Map();
  const { json: registered } = await call<{ token: string | null; user: { id: string } }>("/api/auth/sign-up/email", {
    method: "POST", body: { email, password: testPassword, name: label, callbackURL: "/auth/profile" }, jar,
  });
  createdUserIds.add(registered.user.id);
  assert.equal(registered.token, null, "Unverified signup may not receive a session.");
  await call("/api/auth/sign-in/email", { method: "POST", body: { email, password: testPassword }, jar, status: 403 });
  const url = new URL(await delivery("verification", email));
  assert.equal(url.origin, originUrl.origin);
  await call(url.pathname + url.search, { status: 302, jar });
  const { json: session } = await call<{ user: { id: string; emailVerified: boolean } }>("/api/auth/get-session", { jar });
  assert.equal(session.user.id, registered.user.id);
  assert.equal(session.user.emailVerified, true);
  return { id: session.user.id, jar, email };
}

/** Gets the API value wrapped by the common result envelope. */
async function value<T>(path: string, options?: Options) {
  return (await call<Api<T>>(path, options)).json.data;
}

after(async () => {
  try {
    for (const id of createdUserIds) await database.db.delete(user).where(eq(user.id, id));
  } finally {
    await database.pool.end();
  }
});

test("creator API across authentication, privacy, scheduling and concurrency", { timeout: 120_000 }, async (suite) => {
  await migrate(database.db, { migrationsFolder: "./drizzle" });
  const capabilities = await value<{ phone: boolean; emailVerification: boolean }>("/api/auth-capabilities");
  assert.equal(capabilities.phone, true);
  assert.equal(capabilities.emailVerification, true);
  const signedOut = await call("/api/bookings", { status: 401 });
  assert.match(signedOut.headers.get("cache-control") ?? "", /no-store/);
  const sessionRead = await call("/api/auth/get-session");
  assert.equal(sessionRead.json, null);
  assert.match(sessionRead.headers.get("cache-control") ?? "", /no-store/);

  const creator = await createAccount("creator");
  const guest = await createAccount("guest");
  const other = await createAccount("other");
  const username = "creator_" + runId;
  const avatar = await sharp({ create: { width: 320, height: 320, channels: 3, background: "#8b56bb" } }).jpeg().toBuffer();
  const profile = { firstName: "D’Arcy", lastName: "Patel", username, avatar: "data:image/jpeg;base64," + avatar.toString("base64") };
  const publicUrl = "/api/creators/" + username + "/booking";
  await suite.test("same-origin writes, strict validation and unique username", async () => {
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: profile, headers: { Origin: "https://example.com" }, status: 403 });
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: profile, headers: { "Content-Type": "text/plain" }, status: 415 });
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: "{", status: 400 });
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: { ...profile, firstName: "x".repeat(220_001) }, status: 413 });
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: { ...profile, userId: other.id }, status: 422 });
    await call("/api/profile", { method: "PUT", jar: creator.jar, body: { ...profile, avatar: "data:image/jpeg;base64,dGVzdA==" }, status: 422 });
    const missing = await call<Api<null>>("/api/profile", { method: "PUT", jar: creator.jar, body: { ...profile, avatar: "" }, status: 422 });
    assert.equal(missing.json.error?.code, "AVATAR_REQUIRED");
    assert.equal(await value("/api/profile", { jar: creator.jar }), null);
    const saved = await value<CreatorProfile>("/api/profile", { method: "PUT", jar: creator.jar, body: profile });
    assert.equal(saved.username, profile.username);
    assert.match(saved.avatar, /^data:image\/jpeg;base64,/);
    assert.deepEqual(await value("/api/profile", { jar: creator.jar }), saved);
    assert.deepEqual(await value("/api/profile", { method: "PUT", jar: creator.jar, body: { ...profile, avatar: "" } }), saved);
    await call("/api/profile", { method: "PUT", jar: other.jar, body: profile, status: 409 });
    await value("/api/profile", { method: "PUT", jar: other.jar, body: { ...profile, username: "other_" + runId } });
    await call("/api/website", { method: "PUT", jar: creator.jar, body: { color: "Orange", font: "Inter" }, status: 422 });
    const persisted = await value<{ settings: { color: string }; bookingLinkPublished: boolean }>("/api/website", { method: "PUT", jar: creator.jar, body: { color: "Orange", font: "Urbanist" } });
    assert.equal(persisted.settings.color, "Orange");
    assert.equal(persisted.bookingLinkPublished, false);
  });

  const first = await value<AvailabilityResponse>("/api/availability", { jar: creator.jar });
  assert.equal(first.revision, 0);
  const everyDay = Object.fromEntries(Object.keys(first.settings.hours).map((day) => [day, [{ start: "09:00", end: "18:00" }]])) as AvailabilityResponse["settings"]["hours"];
  const draft = { ...first, settings: { ...first.settings, hours: everyDay, timezone: "UTC", rules: { ...first.settings.rules, notice: "2 hours" } } } satisfies AvailabilityResponse;
  const now = new Date();
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 4, 11));
  const startsAt = date.toISOString();
  const blockDate = new Date(date.getTime() + 86_400_000).toISOString().slice(0, 10);

  await suite.test("availability validates intervals and prevents lost updates", async () => {
    await call("/api/availability", {
      method: "PUT", jar: creator.jar, status: 422,
      body: { ...draft, settings: { ...draft.settings, hours: { ...everyDay, Monday: [{ start: "09:00", end: "12:00" }, { start: "11:00", end: "13:00" }] } } },
    });
    const attempts = await Promise.all([0, 1].map(async (i) => {
      const response = await fetch(originUrl.origin + "/api/availability", {
        method: "PUT",
        headers: { Origin: originUrl.origin, "Content-Type": "application/json", Cookie: [...creator.jar].map(([key, value]) => key + "=" + value).join("; ") },
        body: JSON.stringify({ ...draft, settings: { ...draft.settings, pricing: { video: 1500 + i, voice: 800 } } }),
      });
      await response.text();
      return response.status;
    }));
    assert.deepEqual(attempts.sort(), [200, 409]);
    const saved = await value<AvailabilityResponse>("/api/availability", { jar: creator.jar });
    assert.equal(saved.revision, 1);
    const range = { id: crypto.randomUUID(), start: blockDate, end: blockDate, note: "Private calendar note" };
    await value("/api/availability", { method: "PUT", jar: creator.jar, body: { ...saved, settings: { ...saved.settings, dates: [range] } } });
    assert.equal((await value<AvailabilityResponse>("/api/availability", { jar: other.jar })).revision, 0);
  });

  let acceptedId = "";
  await suite.test("published intake protects ownership, capacity and state transitions", async () => {
    await call(publicUrl, { status: 404 });
    await value("/api/website/booking-link", { method: "PUT", jar: creator.jar, body: { published: true } });
    const offer = await value<Record<string, unknown>>(publicUrl);
    assert.equal(offer.username, username);
    assert.equal("email" in offer || "notes" in offer || "dates" in offer, false);
    const request = { startsAt, mode: "video", message: "A scheduling question." };
    await call(publicUrl, { method: "POST", body: request, status: 401 });
    await call(publicUrl, { method: "POST", body: request, jar: creator.jar, status: 422 });
    await call(publicUrl, { method: "POST", body: { ...request, startsAt: blockDate + "T11:00:00.000Z" }, jar: guest.jar, status: 422 });
    await call(publicUrl, { method: "POST", body: { ...request, startsAt: date.toISOString().slice(0, 10) + "T20:00:00.000Z" }, jar: guest.jar, status: 422 });
    const firstRequest = await value<BookingSummary>(publicUrl, { method: "POST", body: request, jar: guest.jar, status: 201 });
    assert.equal(firstRequest.status, "pending");
    await call(publicUrl, { method: "POST", body: request, jar: guest.jar, status: 409 });
    const secondRequest = await value<BookingSummary>(publicUrl, { method: "POST", body: request, jar: other.jar, status: 201 });
    await call("/api/bookings/" + firstRequest.id, { method: "PATCH", body: { action: "accept", revision: 0 }, jar: other.jar, status: 404 });
    assert.deepEqual(await value("/api/bookings", { jar: other.jar }), []);
    const attempts = await Promise.all([firstRequest.id, secondRequest.id].map(async (id) => {
      const response = await fetch(originUrl.origin + "/api/bookings/" + id, {
        method: "PATCH", headers: { Origin: originUrl.origin, "Content-Type": "application/json", Cookie: [...creator.jar].map(([key, value]) => key + "=" + value).join("; ") },
        body: JSON.stringify({ action: "accept", revision: 0 }),
      });
      await response.text();
      return response.status;
    }));
    assert.deepEqual(attempts.sort(), [200, 409]);
    const snapshot = await value<BookingSummary[]>("/api/bookings", { jar: creator.jar });
    const winner = snapshot.find((record) => record.status === "accepted");
    const pending = snapshot.find((record) => record.status === "pending");
    assert.ok(winner && pending);
    acceptedId = winner.id;
    const pendingGuest = pending.id === firstRequest.id ? guest : other;
    const otherGuest = pending.id === firstRequest.id ? other : guest;
    const guestRequests = publicUrl + "/requests";
    await call(guestRequests, { status: 401 });
    const privateHistory = await call(guestRequests, { jar: pendingGuest.jar });
    assert.match(privateHistory.headers.get("cache-control") ?? "", /no-store/);
    assert.deepEqual(await value(guestRequests, { jar: creator.jar }), []);
    await call("/api/bookings/" + pending.id, { method: "PATCH", body: { action: "accept", revision: 0 }, jar: creator.jar, status: 409 });
    const declined = await value<BookingSummary>("/api/bookings/" + pending.id, {
      method: "PATCH", body: { action: "decline", revision: 0, reason: "Other", message: "Thank you for the request.", shareLink: true }, jar: creator.jar,
    });
    assert.equal(declined.status, "declined");
    assert.deepEqual(await value<GuestBookingRequest[]>(guestRequests, { jar: pendingGuest.jar }), [{
      id: pending.id, mode: "video", startsAt, status: "declined", decisionMessage: "Thank you for the request.", canRebook: true,
    }]);
    const otherHistory = await value<GuestBookingRequest[]>(guestRequests, { jar: otherGuest.jar });
    assert.deepEqual(otherHistory.map(({ id, decisionMessage, canRebook }) => [id, decisionMessage, canRebook]), [[winner.id, null, false]]);
    const restored = await value<BookingSummary>("/api/bookings/" + pending.id, {
      method: "PATCH", body: { action: "undo-decline", revision: declined.revision }, jar: creator.jar,
    });
    assert.equal(restored.status, "pending");
    const [reopened] = await value<GuestBookingRequest[]>(guestRequests, { jar: pendingGuest.jar });
    assert.equal(reopened.decisionMessage, null);
    assert.equal(reopened.canRebook, false);
    const declinedWithoutLink = await value<BookingSummary>("/api/bookings/" + pending.id, {
      method: "PATCH", body: { action: "decline", revision: restored.revision, reason: "Other", message: "", shareLink: false }, jar: creator.jar,
    });
    const [inviteHidden] = await value<GuestBookingRequest[]>(guestRequests, { jar: pendingGuest.jar });
    assert.equal(inviteHidden.status, "declined");
    assert.equal(inviteHidden.canRebook, false);
    const pendingAgain = await value<BookingSummary>("/api/bookings/" + pending.id, {
      method: "PATCH", body: { action: "undo-decline", revision: declinedWithoutLink.revision }, jar: creator.jar,
    });
    await database.db.update(booking).set({ expiresAt: new Date(0) }).where(eq(booking.id, pendingAgain.id));
    await call("/api/bookings/" + pending.id, { method: "PATCH", body: { action: "accept", revision: pendingAgain.revision }, jar: creator.jar, status: 409 });
    assert.equal((await value<GuestBookingRequest[]>(guestRequests, { jar: pendingGuest.jar }))[0].status, "expired");
    await call("/api/bookings", { method: "POST", body: { name: "Calendar test", startsAt }, jar: creator.jar, status: 409 });
    const adjacent = new Date(date.getTime() + 30 * 60_000).toISOString();
    const anotherCall = await value<BookingSummary>("/api/bookings", { method: "POST", body: { name: "Calendar test", startsAt: adjacent }, jar: creator.jar, status: 201 });
    const cancelled = await value<BookingSummary>("/api/bookings/" + anotherCall.id, {
      method: "PATCH", body: { action: "cancel", revision: anotherCall.revision }, jar: creator.jar,
    });
    assert.equal(cancelled.status, "cancelled");
    assert.equal((await value<GuestBookingRequest[]>(guestRequests, { jar: otherGuest.jar }))[0].status, "accepted");
    assert.deepEqual(await value("/api/bookings/cancel-upcoming", { method: "POST", body: {}, jar: creator.jar }), { count: 1 });
    assert.equal((await value<BookingSummary[]>("/api/bookings", { jar: creator.jar })).find(({ id }) => id === acceptedId)?.status, "cancelled");
    assert.equal((await value<GuestBookingRequest[]>(guestRequests, { jar: otherGuest.jar }))[0].status, "cancelled");
    await value("/api/website/booking-link", { method: "PUT", jar: creator.jar, body: { published: false } });
    await call(publicUrl, { status: 404 });
  });

  await suite.test("recovery, single-use token and session revocation", async () => {
    const resetJar: Jar = new Map();
    const anotherPassword = testPassword + " more";
    const returnTo = "/book/" + username;
    const redirectTo = "/auth/reset?" + new URLSearchParams({ returnTo });
    await call("/api/auth/request-password-reset", { method: "POST", body: { email: creator.email, redirectTo }, jar: resetJar });
    const url = new URL(await delivery("reset", creator.email));
    const response = await call(url.pathname + url.search, { status: 302, jar: resetJar });
    const redirect = new URL(response.headers.get("location")!, originUrl);
    assert.equal(redirect.searchParams.get("returnTo"), returnTo);
    const token = redirect.searchParams.get("token");
    assert.ok(token);
    await call("/api/auth/reset-password", { method: "POST", body: { token, newPassword: anotherPassword }, jar: resetJar });
    await call("/api/auth/reset-password", { method: "POST", body: { token, newPassword: anotherPassword }, jar: resetJar, status: 400 });
    await call("/api/profile", { jar: creator.jar, status: 401 });
    await call("/api/auth/sign-in/email", { method: "POST", body: { email: creator.email, password: anotherPassword }, jar: resetJar });
    await call("/api/profile", { jar: resetJar });
    await call("/api/auth/sign-out", { method: "POST", body: {}, jar: resetJar });
    await call("/api/profile", { jar: resetJar, status: 401 });
  });

  await suite.test("Google redirect uses the app callback and returns cancelled guests to sign-in", async () => {
    const jar: Jar = new Map();
    const callbackURL = "/book/" + username;
    const errorCallbackURL = "/auth?" + new URLSearchParams({ social: "retry", returnTo: callbackURL });
    const { json } = await call<{ url: string }>("/api/auth/sign-in/social", {
      method: "POST", jar, body: { provider: "google", callbackURL, errorCallbackURL, disableRedirect: true },
    });
    const consent = new URL(json.url);
    assert.equal(consent.origin, "https://accounts.google.com");
    assert.equal(consent.searchParams.get("redirect_uri"), originUrl.origin + "/api/auth/callback/google");
    const state = consent.searchParams.get("state");
    assert.ok(state);
    const denied = await call("/api/auth/callback/google?" + new URLSearchParams({ state, error: "access_denied" }), {
      status: 302, jar,
    });
    const backToSignIn = new URL(denied.headers.get("location")!, originUrl);
    assert.equal(backToSignIn.origin, originUrl.origin);
    assert.equal(backToSignIn.pathname, "/auth");
    assert.equal(backToSignIn.searchParams.get("returnTo"), callbackURL);
    assert.equal(backToSignIn.searchParams.get("error"), "access_denied");
    assert.equal((await call("/api/auth/get-session", { jar })).json, null);
  });

  await suite.test("mobile verification and atomically bounded code delivery", async () => {
    const phone = "+1555" + String(Number.parseInt(createHash("sha256").update(runId).digest("hex").slice(0, 8), 16) % 10_000_000).padStart(7, "0");
    const jar: Jar = new Map();
    await call("/api/auth/phone-number/request-password-reset", { method: "POST", body: { phoneNumber: phone }, jar, status: 404 });
    await call("/api/auth/phone-number/reset-password", { method: "POST", body: { phoneNumber: phone, otp: "123456", newPassword: testPassword }, jar, status: 404 });
    await call("/api/auth/phone-number/send-otp", { method: "POST", body: { phoneNumber: phone }, jar });
    const code = await delivery("otp", phone);
    assert.match(code, /^\d{6}$/);
    const invalid = code === "000000" ? "000001" : "000000";
    await call("/api/auth/phone-number/verify", { method: "POST", body: { phoneNumber: phone, code: invalid }, jar, status: 400 });
    await call("/api/auth/phone-number/verify", { method: "POST", body: { phoneNumber: phone, code }, jar });
    const session = (await call<{ user: { id: string } }>("/api/auth/get-session", { jar })).json;
    assert.ok(session.user.id);
    createdUserIds.add(session.user.id);
    for (let i = 0; i < 2; i += 1) {
      await call("/api/auth/phone-number/send-otp", { method: "POST", body: { phoneNumber: phone }, jar });
    }
    await call("/api/auth/phone-number/send-otp", { method: "POST", body: { phoneNumber: phone }, jar, status: 429 });
  });
});
