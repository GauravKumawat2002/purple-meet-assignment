import { DesignIcon } from "@/components/designIcon";
import { CallModeIcon } from "./callModeIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import type { BookingRequest } from "../types/bookings.types";
import { PersonAvatar } from "./personAvatar";

type Props = {
	request: BookingRequest;
	error?: string;
	pending?: boolean;
	onClose: () => void;
	onDecline: () => void;
	onAccept: () => void;
};

/** Opens the right-side booking details panel for the selected request. */
export function RequestDetails({
	request,
	error,
	pending,
	onClose,
	onDecline,
	onAccept,
}: Props) {
	const firstName = request.name.split(" ")[0];
	return (
		<SurfaceDialog
			titleId="request-title"
			onClose={onClose}
			maxWidth={500}
			placement="right"
			className="request-details-dialog bg-white"
		>
			<div className="flex min-h-dvh flex-col p-5 sm:p-7">
				<header className="flex items-start gap-3.5 border-b border-line pb-5">
					<PersonAvatar name={request.name} size={52} />
					<div className="min-w-0 grow">
						<h2 id="request-title" className="text-[19px] leading-[25px] font-semibold">
							{request.name}
						</h2>
						<p className="mt-1 text-[13px] leading-[17px] text-muted">
							{request.handle || (request.history === "Brand request" ? "Brand booking" : "Fan booking")}
						</p>
						<div className="mt-1 flex flex-wrap gap-2 text-[11px] font-medium">
							<span className="rounded-full bg-wash px-2 py-[3px] leading-4">
								{request.history}
							</span>
							<span className="rounded-full bg-[#fff4e5] px-2 py-[3px] leading-4 text-[#b06810]">
								Respond in {request.expires}
							</span>
						</div>
					</div>
					<button
						type="button"
						className="text-xl text-subtle"
						aria-label="Close request details"
						onClick={onClose}
					>
						×
					</button>
				</header>
				<dl className="my-5 grid gap-3.5">
					<div className="flex items-start gap-3">
						<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-wash"><CallModeIcon mode={request.mode} size={18} /></span>
						<div>
							<dt className="text-xs text-muted">Call</dt>
							<dd className="mt-0.5 text-sm leading-[18px] font-semibold">
								{request.call.replace(/^(Video|Voice)/, "$1 call")}
							</dd>
						</div>
					</div>
					<div className="flex items-start gap-3">
						<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-wash"><DesignIcon name="calendar" size={18} /></span>
						<div>
							<dt className="text-xs text-muted">When</dt>
							<dd className="mt-0.5 text-sm leading-[18px] font-semibold">{request.time}</dd>
							{request.conflictingRequests > 0 && (
								<dd className="mt-0.5 text-xs leading-[17px] text-[#8a8a96]">
									{request.conflictingRequests} other {request.conflictingRequests === 1 ? "request" : "requests"} for this time — the first
									one you accept gets the slot.
								</dd>
							)}
						</div>
					</div>
					{request.amount !== "—" && (
					<div className="flex items-start gap-3">
						<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-wash"><DesignIcon name="wallet" size={18} /></span>
							<div>
								<dt className="text-xs text-muted">Booking price</dt>
								<dd className="mt-0.5 text-sm leading-[18px] font-semibold">{request.amount}</dd>
								<dd className="mt-0.5 text-xs leading-[17px] text-[#8a8a96]">
									Arrange payments and any refunds directly with your guest. No money is collected here.
								</dd>
							</div>
						</div>
					)}
				</dl>
				{request.message && (
					<div className="rounded-[14px] bg-wash px-4 py-3.5">
						<h3 className="text-xs leading-4 font-semibold text-muted">Message from {firstName}</h3>
						<p className="mt-1.5 break-words text-sm leading-[21px] text-label">“{request.message}”</p>
					</div>
				)}
				{error && (
					<p role="alert" className="my-3 text-sm text-red-600">
						{error}
					</p>
				)}
				<div className="mt-auto flex justify-end gap-2.5 border-t border-line pt-4 font-semibold">
					<button
						className="button min-h-[42px] min-w-[89px] border-red-400 text-red-700"
						disabled={pending}
						onClick={onDecline}
					>
						Decline
					</button>
					<button
						className="button button-dark min-h-10 min-w-[84px] self-center"
						disabled={pending}
						onClick={onAccept}
					>
						Accept
					</button>
				</div>
			</div>
		</SurfaceDialog>
	);
}
