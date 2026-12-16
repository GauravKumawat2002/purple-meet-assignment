import { profileSchema } from "@/feature/auth/schemas/auth.schema";
import { cleanCreatorAvatar } from "@/server/creator/cleanCreatorAvatar";
import { getCreatorProfile, saveCreatorProfile } from "@/server/creator/profile.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

/** Returns the authenticated account's creator profile. */
export async function GET(request: Request) {
  return creatorRoute(request, ({ runtime, actor }) => getCreatorProfile(runtime.db, actor.id));
}

/** Validates and saves the authenticated account's creator profile. */
export async function PUT(request: Request) {
  return creatorRoute(request, async ({ runtime, actor }) => {
    const profile = parseSchema(profileSchema, await readJson(request, 220_000));
    return saveCreatorProfile(runtime.db, actor.id, { ...profile, avatar: await cleanCreatorAvatar(profile.avatar) });
  });
}
