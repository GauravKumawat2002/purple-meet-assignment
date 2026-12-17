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
		<section className="grid gap-3 rounded-[15px] bg-ink p-5 text-white">
			<div className="flex items-center justify-between gap-2 text-xs">
				<span className="rounded-full bg-[#302f36] px-2.5 py-1 text-[#dfdce5]">
					{stage === "live" ? "Live now" : "Next call"}
				</span>
				<span className="text-[#c4c0cc]">{status}</span>
			</div>
			<div className="flex items-center gap-3">
				<span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#302f36]">
					{call.name[0]}
				</span>
				<div>
					<h2 className="text-[15px]">{call.name}</h2>
					<p className="mt-0.5 text-xs text-[#c4c0cc]">
						{call.day} {call.date} · {call.time}
					</p>
				</div>
			</div>
			<button
				type="button"
				className={"button min-h-[34px] border-transparent py-1.5 text-xs disabled:bg-[#302f36] disabled:text-[#bbb7c2] " +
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
			<p className="text-xs text-[#aaa6b3]">
				{stage === "upcoming"
					? "You can join 10 minutes before the call."
					: stage === "soon"
						? "Check your camera and mic in the lobby."
						: "This is a call preview."}
			</p>
		</section>
	);
}
