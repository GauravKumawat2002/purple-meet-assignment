import type { BookingSummary } from "@/types/api.types";
import type { UpcomingBooking } from "../types/bookings.types";

/** Formats a persisted confirmed call for the upcoming and past lists. */
export function upcomingBookingView(booking: BookingSummary): UpcomingBooking {
	const begin = new Date(booking.startsAt);
	const end = new Date(booking.endsAt);
	const clock = Intl.DateTimeFormat("en-IN", {
		hour: "numeric",
		minute: "2-digit",
	});
	const description = (booking.mode === "video" ? "Video" : "Voice") +
		" · " + (end.getTime() - begin.getTime()) / 60_000 + " min";
	const cost =
		booking.priceRupees === null
			? ""
			: " · " +
				new Intl.NumberFormat("en-IN", {
					style: "currency",
					currency: "INR",
					maximumFractionDigits: 0,
				}).format(booking.priceRupees);
	return {
		id: booking.id,
		revision: booking.revision,
		name: booking.name,
		day: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(
			begin,
		),
		date: String(begin.getDate()),
		shortTime: clock.format(begin) + " · " + description,
		time: clock.formatRange(begin, end) + " · " + description + cost,
		photo: booking.photo ?? undefined,
	};
}
