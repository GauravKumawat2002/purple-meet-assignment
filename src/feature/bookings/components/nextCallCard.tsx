import type { CallStage, UpcomingBooking } from "../types/bookings.types";

type Props = {
	call: UpcomingBooking;
	stage: CallStage;
	countdown: string;
	lobbyOpensAt: string;
	minutesSinceStart: number;
	onJoin: () => void;
};

/** Shows the next call, its current join window and lobby action. */
export function NextCallCard({ call, stage, countdown, lobbyOpensAt, minutesSinceStart, onJoin }: Props) {
	const status = stage === "live"
		? minutesSinceStart > 0 ? "Started " + minutesSinceStart + " min ago" : "Just started"
		: "in " + countdown;
	return (
		<section className="grid gap-3.5 rounded-2xl bg-ink p-5 text-white">
			<div className="flex items-center justify-between gap-2 text-xs font-medium">
				<span className="rounded-full bg-[#2e2d34] px-2.5 py-1 text-[11px] leading-[14px] text-[#c8c7d0]">
					{stage === "live" ? "Live now" : "Next call"}
				</span>
				<span className="text-[#c8c7d0]">{status}</span>
			</div>
			<div className="flex items-center gap-3">
				<span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2e2d34] text-[15px] font-semibold">
					{call.name[0]}
				</span>
				<div className="min-w-0">
					<h2 className="truncate text-[15px] leading-5 font-semibold">{call.name}</h2>
					<p className="mt-[3px] text-xs text-[#c8c7d0]">
						{call.day === "Today" ? call.day : call.day + " " + call.date} · {call.shortTime}
					</p>
				</div>
			</div>
			<button
				type="button"
				className={"button min-h-[33px] border-transparent py-1.5 text-[13px] font-semibold disabled:bg-[#2e2d34] disabled:text-[#c8c7d0] " +
					(stage === "live" ? "button-danger" : "bg-white text-ink")}
				disabled={stage === "upcoming"}
				onClick={onJoin}
			>
				{stage === "upcoming"
					? "Opens at " + lobbyOpensAt
					: stage === "soon"
						? "Join call"
						: "Join now"}
			</button>
			<p className="text-[11px] leading-[14px] text-[#9695a0]">
				{stage === "upcoming"
					? "You can join 10 minutes before the call."
					: stage === "soon"
						? "Check your camera and mic in the lobby before joining."
						: "This is a call preview."}
			</p>
		</section>
	);
}
