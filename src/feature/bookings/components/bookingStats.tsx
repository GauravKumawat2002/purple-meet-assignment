import { DesignIcon } from "@/components/designIcon";
import type { BookingSummary } from "@/types/api.types";

/** Shows summary metrics derived from the creator's persisted bookings. */
export function BookingStats({ bookings }: { bookings: BookingSummary[] }) {
	const confirmed = bookings.filter(({ status }) => status === "accepted");
	const stats = [
		[
			"Total video calls",
			confirmed.filter(({ mode }) => mode === "video").length,
		],
		[
			"Total audio calls",
			confirmed.filter(({ mode }) => mode === "voice").length,
		],
		[
			"Pending requests",
			bookings.filter(({ status }) => status === "pending").length,
		],
		["Total bookings", bookings.length],
	] as const;

	return (
		<section
			aria-label="Booking statistics"
			className="mt-8 grid grid-cols-2 gap-3 border-b border-line pb-6 sm:gap-6 xl:grid-cols-4"
		>
			{stats.map(([label, count]) => (
				<article
					key={label}
					className="panel min-h-[106px] rounded-[8px] p-2.5"
				>
					<div className="flex min-h-[64px] items-start gap-2 rounded-[4px] bg-[#f3f3f3] p-2">
						<span className="grid size-5 shrink-0 place-items-center rounded bg-[#e8dff1]">
							<DesignIcon name="broadcast" size={15} />
						</span>
						<div>
							<h2 className="text-[15px] leading-tight text-[#666666]">
								{label}
							</h2>
							<p className="mt-1 text-lg leading-none">
								{count.toLocaleString("en-IN")}
							</p>
						</div>
					</div>
				</article>
			))}
		</section>
	);
}
