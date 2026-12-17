import { usernameSchema } from "@/feature/auth/schemas/auth.schema";
import { listGuestBookingRequests } from "@/server/bookings/bookingIntake.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { parseSchema } from "@/server/http/request";

/** Returns the signed-in guest's requests for the published creator. */
export async function GET(request: Request, { params }: RouteContext<"/api/creators/[username]/booking/requests">) {
  return creatorRoute(request, async ({ runtime, actor }) => {
    const username = parseSchema(usernameSchema, (await params).username);
    return listGuestBookingRequests(runtime.db, username, actor.id);
  });
}
