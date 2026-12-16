import { websiteSettingsSchema } from "@/feature/auth/schemas/auth.schema";
import { getCreatorWebsite, saveCreatorWebsite } from "@/server/creator/profile.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

/** Returns the authenticated creator's website design settings. */
export async function GET(request: Request) {
  return creatorRoute(request, ({ runtime, actor }) => getCreatorWebsite(runtime.db, actor.id));
}

/** Validates and persists website design settings for the authenticated creator. */
export async function PUT(request: Request) {
  return creatorRoute(request, async ({ runtime, actor }) => saveCreatorWebsite(runtime.db, actor.id, parseSchema(websiteSettingsSchema, await readJson(request))));
}
