import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Database } from "../db/database";
import { throttle } from "../db/platform.schema";
import { ApiError } from "../http/apiError";

/** Atomically limits requests per normalized recipient across server instances. */
export async function applyAuthThrottle(
  db: Database, secret: string, action: string, recipient: string, max: number, seconds: number,
) {
  const key = createHmac("sha256", secret).update(action + ":" + recipient).digest("hex");
  const reset = sql`now() + make_interval(secs => ${seconds})`;
  const [record] = await db.insert(throttle).values({ key, count: 1, resetsAt: reset })
    .onConflictDoUpdate({
      target: throttle.key,
      set: {
        count: sql`case when ${throttle.resetsAt} <= now() then 1 else least(${throttle.count} + 1, ${max + 1}) end`,
        resetsAt: sql`case when ${throttle.resetsAt} <= now() then ${reset} else ${throttle.resetsAt} end`,
      },
    }).returning({ count: throttle.count });
  if (record.count > max) throw new ApiError(429, "RATE_LIMITED", "Too many requests. Please try again later.");
}
