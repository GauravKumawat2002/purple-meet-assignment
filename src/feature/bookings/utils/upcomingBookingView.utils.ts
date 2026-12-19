import type { BookingSummary } from "@/types/api.types";
import type { UpcomingBooking } from "../types/bookings.types";

/** Formats a persisted confirmed call for the upcoming and past lists. */
export function upcomingBookingView(booking: BookingSummary, now: number): UpcomingBooking {
	const begin = new Date(booking.startsAt);
	const end = new Date(booking.endsAt);
	const clock = Intl.DateTimeFormat("en-US", {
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
		mode: booking.mode,
		revision: booking.revision,
		name: booking.name,
		day: begin.toDateString() === new Date(now).toDateString() ? "Today" : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(
			begin,
		),
		date: String(begin.getDate()),
		shortTime: clock.format(begin) + " · " + description,
		time: clock.formatRange(begin, end) + " · " + description + cost,
		photo: booking.photo ?? undefined,
	};
}
