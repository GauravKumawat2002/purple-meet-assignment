import { and, eq, sql } from "drizzle-orm";
import type { AvailabilityResponse, AvailabilitySettings } from "@/types/api.types";
import { defaultHours, defaultPricing, defaultRules } from "@/feature/bookings/data/availability.data";
import type { Database } from "../db/database";
import { availability, creatorProfile } from "../db/platform.schema";
import { ApiError } from "../http/apiError";

export const defaultAvailability: AvailabilitySettings = {
  hours: defaultHours,
  dates: [],
  rules: defaultRules,
  timezone: "Asia/Kolkata (IST)",
  pricing: defaultPricing,
};

/** Loads the creator's own current schedule along with its revision for safe editing. */
export async function getAvailability(db: Database, actorId: string): Promise<AvailabilityResponse> {
  const [result] = await db.select({
    profile: creatorProfile.userId,
    settings: availability.settings,
    revision: availability.revision,
  }).from(creatorProfile).leftJoin(availability, eq(availability.creatorId, creatorProfile.userId))
    .where(eq(creatorProfile.userId, actorId));

  if (!result) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
  return { settings: result.settings ?? defaultAvailability, revision: result.revision ?? 0 };
}

/** Uses optimistic concurrency so saving stale hours never overwrites a newer schedule. */
export async function saveAvailability(db: Database, actorId: string, { revision, settings }: AvailabilityResponse): Promise<AvailabilityResponse> {
  return db.transaction(async (tx) => {
    const [profile] = await tx.select({ id: creatorProfile.userId }).from(creatorProfile)
      .where(eq(creatorProfile.userId, actorId)).for("update");
    if (!profile) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
    const [saved] = revision === 0
      ? await tx.insert(availability).values({ creatorId: actorId, settings }).onConflictDoNothing().returning({ settings: availability.settings, revision: availability.revision })
      : await tx.update(availability).set({ settings, revision: sql`${availability.revision} + 1`, updatedAt: new Date() })
        .where(and(eq(availability.creatorId, actorId), eq(availability.revision, revision)))
        .returning({ settings: availability.settings, revision: availability.revision });
    if (!saved) throw new ApiError(409, "STALE_AVAILABILITY", "The schedule changed. Reload before saving again.");
    return saved;
  });
}
