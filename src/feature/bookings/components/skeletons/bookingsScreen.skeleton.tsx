import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { BookingLinkPillSkeleton } from "./bookingLinkPill.skeleton";
import { BookingRequestCardSkeleton } from "./bookingRequestCard.skeleton";
import { BookingStatsSkeleton } from "./bookingStats.skeleton";
import { DashboardShellSkeleton } from "./dashboardShell.skeleton";
import { NextCallCardSkeleton } from "./nextCallCard.skeleton";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Matches the bookings dashboard through initial load, with or without the live shell. */
export function BookingsScreenSkeleton({ contentOnly = false, showBrandControls = false }: {
	contentOnly?: boolean;
	showBrandControls?: boolean;
}) {
	const content = (
		<LoadingStatus label="Loading bookings">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="grid gap-1.5">
					<SkeletonBlock className="h-[31px] w-32" />
					<SkeletonBlock className="h-[18px] w-[min(400px,80vw)]" />
				</div>
				<div className="flex flex-wrap gap-2">
					<SkeletonBlock className="h-[42px] w-[255px] rounded-[10px]" />
					{showBrandControls && <SkeletonBlock className="h-[42px] w-[170px] rounded-[10px]" />}
				</div>
			</div>
			<BookingStatsSkeleton />
			<div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,736fr)_minmax(275px,340fr)]">
				<div className="min-w-0">
					<div className="mb-6 flex min-h-[18px] items-center justify-between gap-3">
						<SkeletonBlock className="h-4 w-24 rounded-[10px]" />
						<SkeletonBlock className="h-3.5 w-20" />
					</div>
					<div className="grid gap-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<SkeletonBlock className="h-4 w-36" />
							<SkeletonBlock className="h-3 w-40" />
						</div>
						<BookingRequestCardSkeleton />
						<BookingRequestCardSkeleton />
					</div>
					<div className="mt-6">
						<SkeletonBlock className="mb-3 h-4 w-24" />
						<div className="panel divide-y divide-line">
							{[0, 1].map((item) => (
								<div key={item} className="flex items-center gap-3 px-4 py-4 sm:px-5">
									<SkeletonBlock className="size-[54px] rounded-[10px]" />
									<PersonAvatarSkeleton size={26} />
									<div className="grid min-w-0 grow gap-1">
										<SkeletonBlock className="h-3.5 w-24" />
										<SkeletonBlock className="h-3 w-28" />
									</div>
									<SkeletonBlock className="hidden h-8 w-20 rounded-[10px] sm:block" />
								</div>
							))}
						</div>
					</div>
				</div>
				<div className="grid gap-4">
					<NextCallCardSkeleton />
					{showBrandControls ? <BookingLinkPillSkeleton /> : <SkeletonBlock className="h-[60px] w-full rounded-[14px]" />}
				</div>
			</div>
		</LoadingStatus>
	);
	return contentOnly ? content : <DashboardShellSkeleton>{content}</DashboardShellSkeleton>;
}
