import { applyAuthThrottle } from "@/server/auth/authThrottle.service";
import { creatorRoute } from "@/server/http/creatorRoute";
import { getPublishedBookingPage, requestFanCall } from "@/server/bookings/bookingIntake.service";
import { usernameSchema } from "@/feature/auth/schemas/auth.schema";
import { fanRequestSchema } from "@/feature/bookings/schemas/booking.schema";
import { apiFailure, apiJson } from "@/server/http/apiError";
import { parseSchema, readJson } from "@/server/http/request";
import { getRuntime } from "@/server/runtime/runtime";

/** Reads a creator's intentionally published booking offering. */
export async function GET(request: Request, { params }: RouteContext<"/api/creators/[username]/booking">) {
  try {
    const username = parseSchema(usernameSchema, (await params).username);
    return apiJson(await getPublishedBookingPage(getRuntime().db, username));
  } catch (error) {
    return apiFailure(error);
  }
}

/** Accepts a validated booking request from a signed-in guest. */
export async function POST(request: Request, { params }: RouteContext<"/api/creators/[username]/booking">) {
  return creatorRoute(request, async ({ runtime, actor }) => {
    const username = parseSchema(usernameSchema, (await params).username);
    const input = parseSchema(fanRequestSchema, await readJson(request));
    await applyAuthThrottle(runtime.db, runtime.config.BETTER_AUTH_SECRET, "booking-request", actor.id, 12, 300);
    return requestFanCall(runtime.db, username, actor, input);
  }, 201);
}
