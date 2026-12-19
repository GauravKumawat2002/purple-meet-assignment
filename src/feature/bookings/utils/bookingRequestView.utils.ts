import type { BookingSummary } from "@/types/api.types";
import type { BookingRequest } from "../types/bookings.types";

export type PendingBookingView = BookingRequest & { revision: number };

/** Formats one persisted pending request for the creator's cards and decision dialogs. */
export function bookingRequestView(
	booking: BookingSummary,
	now: number,
	conflictingRequests: number,
): PendingBookingView {
	const start = new Date(booking.startsAt);
	const end = new Date(booking.endsAt);
	const date = Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		weekday: "short",
	}).format(start);
	const time = Intl.DateTimeFormat("en-US", {
		hour: "numeric",
		minute: "2-digit",
	});
	const amount = new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0,
	});
	const expires = booking.expiresAt
		? Math.max(
				1,
				Math.ceil((Date.parse(booking.expiresAt) - now) / 3_600_000),
			) + "h"
		: "soon";
	return {
		id: booking.id,
		mode: booking.mode,
		name: booking.name,
		handle: booking.handle,
		revision: booking.revision,
		conflictingRequests,
		history: booking.category === "brand" ? "Brand request" : "Fan request",
		call:
			(booking.mode === "video" ? "Video" : "Voice") +
			" · " +
			(end.getTime() - start.getTime()) / 60_000 +
			" min",
		amount:
			booking.priceRupees === null
				? "—"
				: amount.format(booking.priceRupees),
		expires,
		time: date + " · " + time.formatRange(start, end),
		message: booking.message,
		photo: booking.photo ?? undefined,
	};
}
