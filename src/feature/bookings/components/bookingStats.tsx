import { DesignIcon } from "@/components/designIcon";
import type { BookingSummary } from "@/types/api.types";

/** Shows summary metrics derived from the creator's persisted bookings. */
export function BookingStats({ bookings, now, compact = false }: { bookings: BookingSummary[]; now: number; compact?: boolean }) {
	const confirmed = bookings.filter(({ status }) => status === "accepted");
	const stats = [
		["Total brand calls", confirmed.filter(({ category }) => category === "brand")],
		["Total video calls", confirmed.filter(({ mode }) => mode === "video")],
		["Total audio calls", confirmed.filter(({ mode }) => mode === "voice")],
		["Total bookings", confirmed],
	] as const;

	/** Compares calls starting in the last seven days with the prior seven days. */
	function change(calls: BookingSummary[]) {
		const week = 7 * 24 * 60 * 60 * 1000;
		return calls.reduce((total, call) => {
			const age = now - Date.parse(call.startsAt);
			if (age < 0 || age >= 2 * week) return total;
			return total + (age < week ? 1 : -1);
		}, 0);
	}

	return (
		<section
			aria-label="Booking statistics"
			className={`grid grid-cols-2 gap-3 border-b border-line pb-[23px] sm:gap-6 xl:mr-[7px] xl:grid-cols-4 ${compact ? "mt-6" : "mt-8"}`}
		>
			{stats.map(([label, calls]) => {
				const delta = change(calls);
				return (
					<article
						key={label}
						className="panel min-h-[134px] rounded-[7px] border-[#ededed] p-2.5"
					>
						<div className="flex min-h-[64px] flex-wrap items-start gap-[5px] rounded-[4px] bg-[#f5f5f5] p-1.5 sm:flex-nowrap">
							<span className="grid size-[19px] shrink-0 place-items-center rounded bg-[#e5deeb]">
								<DesignIcon name="broadcast" size={15} />
							</span>
							<div className="min-w-0 [overflow-wrap:anywhere]">
								<h2 className="text-[15px] leading-[21px] text-[#757575]">
									{label}
								</h2>
								<p className="mt-[3px] text-lg leading-5 font-semibold text-black">
									{calls.length.toLocaleString("en-IN")}
								</p>
							</div>
						</div>
						<p className="mt-5 flex flex-wrap items-center gap-1 text-sm leading-[22px] text-subtle sm:text-base">
							<DesignIcon name="trend" size={17} className={"mx-0.5 " + (delta < 0 ? "rotate-90" : "")} />
							<span className={delta > 0 ? "text-green-700" : delta < 0 ? "text-red-700" : ""}>
								{delta > 0 ? "+" : ""}{delta}
							</span>
							from last week
						</p>
					</article>
				);
			})}
		</section>
	);
}
