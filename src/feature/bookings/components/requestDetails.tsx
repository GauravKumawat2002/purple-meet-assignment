import { DesignIcon } from "@/components/designIcon";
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
		>
			<div className="flex min-h-dvh flex-col p-5 sm:p-7">
				<header className="flex items-start gap-3 border-b border-line pb-6">
					<PersonAvatar name={request.name} size={52} />
					<div className="min-w-0 grow">
						<h2 id="request-title" className="text-xl">
							{request.name}
						</h2>
						<p className="mt-1 text-[13px] text-muted">
							{request.handle || request.history}
						</p>
						<div className="mt-1 flex flex-wrap gap-2 text-xs">
							<span className="rounded-full bg-wash px-2 py-0.5">
								{request.history}
							</span>
							<span className="rounded-full bg-[#fdf1e1] px-2 py-0.5 text-[#98550a]">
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
				<dl className="my-5 grid gap-4">
					<div className="flex items-start gap-2.5">
						<DesignIcon name="phone" size={28} />
						<div>
							<dt className="text-xs text-subtle">Call</dt>
							<dd className="text-sm">
								{request.call.replace("Video", "Video call")}
							</dd>
						</div>
					</div>
					<div className="flex items-start gap-2.5">
						<DesignIcon name="calendar" size={28} />
						<div>
							<dt className="text-xs text-subtle">When</dt>
							<dd className="text-sm">{request.time}</dd>
							{request.conflict && (
								<dd className="mt-1 text-xs text-subtle">
									1 other request for this time — the first
									one you accept gets the slot.
								</dd>
							)}
						</div>
					</div>
					{request.amount !== "—" && (
						<div className="flex items-start gap-2.5">
							<DesignIcon name="wallet" size={28} />
							<div>
								<dt className="text-xs text-subtle">Payment</dt>
								<dd className="text-sm">{request.amount}</dd>
								<dd className="mt-1 text-xs text-subtle">
									Any payment is handled outside this app.
								</dd>
							</div>
						</div>
					)}
				</dl>
				<div className="rounded-[14px] bg-wash p-4">
					<h3 className="text-xs text-muted">
						Message from {firstName}
					</h3>
					<p className="mt-2 text-sm text-label">
						“{request.message}”
					</p>
				</div>
				{error && (
					<p role="alert" className="my-3 text-sm text-red-600">
						{error}
					</p>
				)}
				<div className="mt-auto flex justify-end gap-2 border-t border-line pt-4">
					<button
						className="button border-red-400 text-red-600"
						disabled={pending}
						onClick={onDecline}
					>
						Decline
					</button>
					<button
						className="button button-dark"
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
