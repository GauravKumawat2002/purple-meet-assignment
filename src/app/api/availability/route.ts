import { saveAvailabilitySchema } from "@/feature/bookings/schemas/booking.schema";
import { getAvailability, saveAvailability } from "@/server/bookings/availability.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

/** Loads the authenticated creator's availability and pricing. */
export async function GET(request: Request) {
  return creatorRoute(request, ({ runtime, actor }) => getAvailability(runtime.db, actor.id));
}

/** Validates and saves the authenticated creator's availability and pricing. */
export async function PUT(request: Request) {
  return creatorRoute(request, async ({ runtime, actor }) => saveAvailability(runtime.db, actor.id, parseSchema(saveAvailabilitySchema, await readJson(request, 32_768))));
}
