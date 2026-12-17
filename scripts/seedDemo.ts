import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { createAuth } from "../src/server/auth/auth";
import { defaultAvailability } from "../src/server/bookings/availability.service";
import { user } from "../src/server/db/auth.schema";
import { openDatabase } from "../src/server/db/database";
import { availability, booking, creatorProfile } from "../src/server/db/platform.schema";
import { readRuntimeConfig } from "../src/server/runtime/config";

const email = "aanya@example.com";
const password = "Creator demo passphrase 2026";

/** Seeds a loopback development database with a demo profile and persisted bookings. */
async function seedDemo() {
  config({ path: [".env.local", ".env"], quiet: true });
  const runtime = readRuntimeConfig();
  const databaseUrl = new URL(runtime.DATABASE_URL);
  if (!runtime.devDelivery || !["localhost", "127.0.0.1", "[::1]"].includes(databaseUrl.hostname) ||
      !databaseUrl.pathname.endsWith("_dev")) {
    throw new Error("Demo accounts require loopback development delivery and a database ending in _dev.");
  }

  const { db, pool } = openDatabase(databaseUrl.href);
  try {
    const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
    if (existing) {
      console.info("The demo sign-in already exists. Existing data was preserved.");
      return;
    }
    const auth = createAuth({ ...runtime, capabilities: { ...runtime.capabilities, emailVerification: false } }, db);
    const { user: demo } = await auth.api.signUpEmail({ body: { email, name: "Aanya Kapoor", password } });
    const now = Date.now();
    const minute = 60_000;
    const day = 1_440 * minute;

    await db.transaction(async (tx) => {
      await tx.update(user).set({ emailVerified: true }).where(eq(user.id, demo.id));
      await tx.insert(creatorProfile).values({ userId: demo.id, username: "aanya", firstName: "Aanya", lastName: "Kapoor" });
      await tx.insert(availability).values({ creatorId: demo.id, settings: defaultAvailability });
      await tx.insert(booking).values([
        { creatorId: demo.id, name: "Priya Sharma", handle: "@priya.wellness", category: "fan", mode: "video", startsAt: new Date(now + 3 * day), endsAt: new Date(now + 3 * day + 30 * minute), expiresAt: new Date(now + day), priceRupees: 1500, message: "Excited to chat about my wellness routine!", photo: "priya" },
        { creatorId: demo.id, name: "Rohan Mehta", handle: "@rohan.lifts", category: "fan", mode: "voice", startsAt: new Date(now + 4 * day), endsAt: new Date(now + 4 * day + 15 * minute), expiresAt: new Date(now + 2 * day), priceRupees: 800, message: "Quick fitness questions after your last reel.", photo: "rohan" },
        { creatorId: demo.id, name: "Studio North", category: "brand", mode: "video", startsAt: new Date(now + 5 * day), endsAt: new Date(now + 5 * day + 30 * minute), expiresAt: new Date(now + 2 * day), message: "Could we discuss a creative partnership?" },
        { creatorId: demo.id, name: "Kabir Singh", category: "fan", mode: "video", startsAt: new Date(now + 8 * minute), endsAt: new Date(now + 38 * minute), status: "accepted", priceRupees: 1500, photo: "kabir" },
        { creatorId: demo.id, name: "Ananya Rao", category: "fan", mode: "voice", startsAt: new Date(now + day), endsAt: new Date(now + day + 15 * minute), status: "accepted", priceRupees: 800, photo: "ananya" },
      ]);
    }).catch(async (error: unknown) => {
      await db.delete(user).where(eq(user.id, demo.id));
      throw error;
    });
    console.info("Local demo profile and bookings created. See README.md for sign-in.");
  } finally {
    await pool.end();
  }
}

seedDemo().catch((error: unknown) => {
  console.error(error instanceof Error ? error.name : "Demo setup failed.");
  process.exitCode = 1;
});
