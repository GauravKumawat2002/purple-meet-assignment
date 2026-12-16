import { z } from "zod";
import { setBookingPublication } from "@/server/bookings/bookingIntake.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

const publication = z.strictObject({ published: z.boolean() });

/** Changes the visibility of the creator's booking link and public booking offering. */
export async function PUT(request: Request) {
	return creatorRoute(request, async ({ runtime, actor }) => {
		const { published } = parseSchema(publication, await readJson(request));
		return setBookingPublication(runtime.db, actor.id, published);
	});
}
