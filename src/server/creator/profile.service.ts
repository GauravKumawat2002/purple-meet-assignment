import { eq } from "drizzle-orm";
import type { CreatorProfile, WebsiteSettings } from "@/types/api.types";
import type { Database } from "../db/database";
import { creatorProfile } from "../db/platform.schema";
import { ApiError } from "../http/apiError";
import { isPostgresError } from "../db/postgresError";

const reservedUsernames = new Set(["admin", "account", "api", "auth", "bookings", "creators", "dashboard", "help", "login", "profile", "support", "website"]);

const profileFields = {
  firstName: creatorProfile.firstName, lastName: creatorProfile.lastName,
  username: creatorProfile.username, avatar: creatorProfile.avatar,
};

/** Reads the signed-in account's own profile or returns null before onboarding. */
export async function getCreatorProfile(db: Database, actorId: string): Promise<CreatorProfile | null> {
  const [profile] = await db.select(profileFields).from(creatorProfile).where(eq(creatorProfile.userId, actorId));
  return profile ?? null;
}

/** Upserts the actor's profile and reports a conflicting username as a field error. */
export async function saveCreatorProfile(db: Database, actorId: string, profile: CreatorProfile) {
  if (reservedUsernames.has(profile.username)) throw new ApiError(409, "USERNAME_TAKEN", "This username is already taken.", { username: "Choose another username." });
  try {
    const [saved] = await db.insert(creatorProfile).values({ userId: actorId, ...profile })
      .onConflictDoUpdate({ target: creatorProfile.userId, set: { ...profile, updatedAt: new Date() } })
      .returning(profileFields);
    return saved;
  } catch (error) {
    if (isPostgresError(error, "23505")) {
      throw new ApiError(409, "USERNAME_TAKEN", "This username is already taken.", { username: "Choose another username." });
    }
    throw error;
  }
}

/** Reads persisted website preferences for a creator account. */
export async function getCreatorWebsite(db: Database, actorId: string) {
  const [record] = await db.select({ settings: creatorProfile.website, username: creatorProfile.username, bookingLinkPublished: creatorProfile.bookingLinkPublished })
    .from(creatorProfile).where(eq(creatorProfile.userId, actorId));
  if (!record) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
  return record;
}

/** Saves only the website preferences explicitly accepted by the API. */
export async function saveCreatorWebsite(db: Database, actorId: string, settings: WebsiteSettings) {
  const [record] = await db.update(creatorProfile).set({ website: settings, updatedAt: new Date() })
    .where(eq(creatorProfile.userId, actorId)).returning({ settings: creatorProfile.website, username: creatorProfile.username, bookingLinkPublished: creatorProfile.bookingLinkPublished });
  if (!record) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
  return record;
}
