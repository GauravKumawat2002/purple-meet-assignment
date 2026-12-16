import { cancelUpcoming } from "@/server/bookings/booking.service";
import { creatorRoute } from "@/server/http/creatorRoute";

/** Cancels the authenticated creator's future confirmed calls. */
export async function POST(request: Request) {
  return creatorRoute(request, ({ runtime, actor }) => cancelUpcoming(runtime.db, actor.id));
}
