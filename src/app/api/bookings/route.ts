import { brandCallSchema } from "@/feature/bookings/schemas/booking.schema";
import {
	listBookings,
	scheduleBrandCall,
} from "@/server/bookings/booking.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

/** Returns the actor's pending, upcoming and historical booking records. */
export async function GET(request: Request) {
	return creatorRoute(request, ({ runtime, actor }) =>
		listBookings(runtime.db, actor.id),
	);
}

/** Schedules a brand call for the authenticated creator account. */
export async function POST(request: Request) {
	return creatorRoute(
		request,
		async ({ runtime, actor }) =>
			scheduleBrandCall(
				runtime.db,
				actor.id,
				parseSchema(brandCallSchema, await readJson(request)),
			),
		201,
	);
}
