import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { BookingLinkPillSkeleton } from "./bookingLinkPill.skeleton";
import { DashboardShellSkeleton } from "./dashboardShell.skeleton";
import { WeeklyHoursSkeleton } from "./weeklyHours.skeleton";

/** Mirrors the availability editor while the route, creator or saved settings resolve. */
export function AvailabilityScreenSkeleton({ contentOnly = false }: { contentOnly?: boolean }) {
	const content = (
		<LoadingStatus label="Loading availability">
			<SkeletonBlock className="-mt-1 mb-6 h-[17px] w-20" />
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="grid gap-1.5">
					<SkeletonBlock className="h-[31px] w-36" />
					<SkeletonBlock className="h-[18px] w-[min(375px,80vw)]" />
				</div>
				<div className="flex flex-wrap gap-3 xl:order-last">
					<SkeletonBlock className="h-10 w-[180px] rounded-[10px]" />
					<SkeletonBlock className="h-10 w-[146px] rounded-[10px]" />
				</div>
				<div className="inline-flex h-10 w-[196px] max-w-full gap-1 rounded-[10px] border border-line bg-paper p-1">
					<SkeletonBlock className="h-full w-1/2 rounded-[8px]" />
					<SkeletonBlock className="h-full flex-1 rounded-[8px]" />
				</div>
			</div>
			<div className="mt-6 grid items-start gap-6 pb-10 xl:grid-cols-[minmax(0,716fr)_minmax(300px,360fr)]">
				<WeeklyHoursSkeleton />
				<div className="grid min-w-0 gap-4">
					<div className="panel grid gap-3 p-5">
						<SkeletonBlock className="h-5 w-36" />
						<SkeletonBlock className="h-3 w-full" />
						<SkeletonBlock className="h-[35px] w-full rounded-[10px]" />
					</div>
					<div className="panel grid gap-3 p-5">
						<SkeletonBlock className="h-5 w-28" />
						<SkeletonBlock className="h-3 w-full" />
						{[0, 1, 2].map((row) => (
							<div key={row} className="flex items-center justify-between gap-2">
								<SkeletonBlock className="h-3.5 w-24" />
								<SkeletonBlock className="h-7 w-24" />
							</div>
						))}
					</div>
					<div className="panel grid gap-3 p-5">
						<SkeletonBlock className="h-5 w-36" />
						<SkeletonBlock className="h-3 w-full" />
					</div>
				</div>
			</div>
			<BookingLinkPillSkeleton compact />
		</LoadingStatus>
	);
	return contentOnly ? content : <DashboardShellSkeleton>{content}</DashboardShellSkeleton>;
}
