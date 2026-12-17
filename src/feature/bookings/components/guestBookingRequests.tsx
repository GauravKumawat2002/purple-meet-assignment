import type { GuestBookingRequest } from "@/types/api.types";

const statusLabel = {
	pending: "Awaiting review",
	accepted: "Confirmed",
	declined: "Declined",
	cancelled: "Canceled",
	expired: "Expired",
} satisfies Record<GuestBookingRequest["status"], string>;

/** Shows the guest the creator's decision and the option to pick a new time when shared. */
export function GuestBookingRequests({
	requests,
	onRebook,
}: {
	requests: GuestBookingRequest[];
	onRebook: () => void;
}) {
	if (!requests.length) return null;

	return (
		<section className="panel grid gap-3 p-5" aria-labelledby="guest-requests-title">
			<h2 id="guest-requests-title" className="text-lg font-semibold">Your requests</h2>
			<ul className="divide-y divide-line">
				{requests.map((request) => (
					<li className="grid gap-2 py-3" key={request.id}>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<p className="text-sm">
								{request.mode === "video" ? "Video call" : "Voice call"} ·{" "}
								<time dateTime={request.startsAt}>
									{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(request.startsAt))}
								</time>
							</p>
							<span className="rounded-full bg-wash px-2.5 py-1 text-xs text-label">{statusLabel[request.status]}</span>
						</div>
						{request.decisionMessage && (
							<p className="whitespace-pre-wrap break-words text-sm text-muted">{request.decisionMessage}</p>
						)}
						{request.canRebook && (
							<a href="#request-booking" className="justify-self-start text-sm underline" onClick={onRebook}>
								Pick another time
							</a>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}
