"use client";

import Link from "next/link";
import { useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import {
	useBookingPublicationMutation,
	useWebsiteQuery,
} from "@/feature/website/queries/website.queries";
import { BookingLinkPillSkeleton } from "./skeletons/bookingLinkPill.skeleton";

/** Lets a creator publish, copy, open or unpublish their working booking link. */
export function BookingLinkPill({ compact = false }: { compact?: boolean }) {
	const website = useWebsiteQuery(true);
	const publication = useBookingPublicationMutation();
	const [status, setStatus] = useState("");
	const info = website.data;
	const path = info ? "/book/" + encodeURIComponent(info.username) : "";

	/** Copies the current origin and published booking path to the clipboard. */
	async function copy() {
		try {
			await navigator.clipboard.writeText(
				new URL(path, window.location.origin).href,
			);
			setStatus("Copied");
		} catch {
			setStatus("Couldn’t copy");
		}
	}

	/** Changes the publication state and reports delivery errors to the creator. */
	async function changeVisibility(published: boolean) {
		setStatus("");
		try {
			await publication.mutateAsync(published);
		} catch (failure) {
			setStatus(
				failure instanceof Error
					? failure.message
					: "Couldn’t update the booking link.",
			);
		}
	}

	if (website.isLoading)
		return (
			<LoadingStatus label="Loading your booking link">
				<BookingLinkPillSkeleton compact={compact} />
			</LoadingStatus>
		);

	return (
		<div
			className={
				compact
					? "panel mt-4 flex max-w-full flex-wrap items-center gap-2.5 rounded-2xl py-2 pr-2 pl-4 shadow-[0_6px_20px_#18171d1f] sm:rounded-full xl:fixed xl:right-8 xl:bottom-6 xl:z-10"
					: "panel grid gap-3 p-5"
			}
		>
			{compact && <DesignIcon name="globe" />}
			<div className="min-w-0">
				<p
					className={
						compact
							? "text-[11px] leading-[14px] font-medium text-muted"
							: "text-sm font-medium"
					}
				>
					Your booking page
				</p>
				<div className="flex max-w-44 items-center gap-1.5 text-[13px] leading-[17px] font-semibold [overflow-wrap:anywhere]">
					{!compact && <DesignIcon name="link" />}
					{info?.bookingLinkPublished
						? path
						: "Private until you publish"}
				</div>
			</div>
			{info && (
				<div className="flex flex-wrap items-center gap-2">
					{info.bookingLinkPublished ? (
						<>
							<button
								type="button"
								className="button min-h-[35px] rounded-full px-3.5 py-1 text-[13px] font-semibold"
								onClick={() => void copy()}
							>
								Copy
							</button>
							<Link
								href={path}
								className="button button-dark min-h-[35px] rounded-full px-3.5 py-1 text-[13px] font-semibold"
							>
								<DesignIcon
									name="external"
									size={13}
									className="brightness-0 invert"
								/>
								Open
							</Link>
							<button
								type="button"
								aria-label="Unpublish"
								title="Unpublish booking page"
								className="button button-quiet min-h-8 px-2 py-1 text-xs"
								disabled={publication.isPending}
								onClick={() => void changeVisibility(false)}
							>
								Unpublish
							</button>
						</>
					) : (
						<button
							type="button"
							className="button button-dark min-h-[35px] rounded-full px-3.5 py-1 text-[13px] font-semibold"
							disabled={publication.isPending}
							onClick={() => void changeVisibility(true)}
						>
							Publish link
						</button>
					)}
				</div>
			)}
			{status && (
				<p role="status" className="text-xs text-muted">
					{status}
				</p>
			)}
		</div>
	);
}
