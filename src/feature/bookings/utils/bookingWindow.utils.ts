import type { BookingSummary } from "@/types/api.types";

/** Determines the current lobby window for a confirmed booking. */
export function bookingWindow(booking: BookingSummary, now: number) {
  const until = Date.parse(booking.startsAt) - now;
  if (booking.status !== "accepted" || Date.parse(booking.endsAt) <= now) return "closed";
  if (until <= 0) return "live";
  return until <= 10 * 60_000 ? "soon" : "upcoming";
}
