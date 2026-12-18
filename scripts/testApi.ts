import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createWriteStream } from "node:fs";
import { mkdtemp, rmdir, unlink } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

/** Chooses a loopback port for a test server separate from the development app. */
async function choosePort() {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  try {
    const address = probe.address();
    if (!address || typeof address === "string") throw new Error("Couldn’t reserve a loopback test port.");
    return address.port;
  } finally {
    probe.close();
  }
}

/** Checks that the isolated test API is serving requests with console delivery. */
async function waitForApi(origin: string) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(origin + "/api/auth-capabilities", { signal: AbortSignal.timeout(1_500) });
      const result = await response.json() as { data?: { phone: boolean; emailVerification: boolean } };
      if (response.ok && result.data?.phone && result.data.emailVerification) return;
    } catch {
      // The development server may still be compiling the first request.
    }
    await delay(150);
  }
  throw new Error("The isolated test server did not start with local email and phone delivery.");
}

/** Runs the real HTTP suite against a dedicated PostgreSQL development database. */
async function runTests() {
  const connection = process.env.TEST_DATABASE_URL;
  if (!connection) throw new Error("Set TEST_DATABASE_URL to a loopback PostgreSQL database ending in _test.");
  const parsed = new URL(connection);
  if (!["postgres:", "postgresql:"].includes(parsed.protocol) ||
      !["127.0.0.1", "localhost"].includes(parsed.hostname) || !parsed.pathname.endsWith("_test")) {
    throw new Error("Refusing to run write tests against a database outside the local _test target.");
  }

  const port = await choosePort();
  const origin = "http://127.0.0.1:" + port;
  const scratch = await mkdtemp(join(tmpdir(), "purple-meet-api-"));
  const logPath = join(scratch, "delivery.log");
  const log = createWriteStream(logPath, { mode: 0o600 });
  const logReady = once(log, "open");
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", String(port)], {
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      NODE_ENV: "development",
      CREATORS_DIST_DIR: ".next-fullstack-run",
      DATABASE_URL: connection,
      APP_ORIGIN: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      AUTH_DEV_DELIVERY: "true",
      AUTH_REQUIRE_EMAIL_VERIFICATION: "true",
      GOOGLE_CLIENT_ID: "local-oauth-test.apps.googleusercontent.com",
      GOOGLE_CLIENT_SECRET: "local-placeholder",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });
  server.stdout?.pipe(log, { end: false });
  server.stderr?.pipe(log, { end: false });
  const stopped = once(server, "exit");
  try {
    await logReady;
    await Promise.race([
      waitForApi(origin),
      stopped.then(() => { throw new Error("The isolated test server exited before it was ready."); }),
    ]);
    const suite = spawn(process.execPath, [
      "--import", "tsx", "--test", "tests/api/platform.route.test.ts", "tests/api/twilioVerify.service.test.ts",
      "tests/api/normalizePhone.utils.test.ts", "tests/api/config.test.ts", "tests/api/findOpenHours.utils.test.ts",
      "tests/api/timeOptions.utils.test.ts",
    ], {
      windowsHide: true,
      stdio: "inherit",
      env: { ...process.env, TEST_API_ORIGIN: origin, TEST_DATABASE_URL: connection, TEST_AUTH_LOG: logPath },
    });
    const [status] = await once(suite, "exit");
    if (status !== 0) process.exitCode = 1;
  } finally {
    if (server.exitCode === null && server.signalCode === null) server.kill();
    await Promise.race([stopped, delay(2_000)]).catch(() => {});
    log.end();
    if (!log.closed) await once(log, "close");
    await unlink(logPath);
    await rmdir(scratch);
  }
}

runTests().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "The API test runner failed.");
  process.exitCode = 1;
});
