import { bookingActionSchema, bookingIdSchema } from "@/feature/bookings/schemas/booking.schema";
import { editBooking } from "@/server/bookings/booking.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema, readJson } from "@/server/http/request";

/** Applies a validated action to one booking the caller owns. */
export async function PATCH(request: Request, { params }: RouteContext<"/api/bookings/[id]">) {
  return creatorRoute(request, async ({ runtime, actor }) => {
    const id = parseSchema(bookingIdSchema, (await params).id);
    return editBooking(runtime.db, actor.id, id, parseSchema(bookingActionSchema, await readJson(request)));
  });
}
