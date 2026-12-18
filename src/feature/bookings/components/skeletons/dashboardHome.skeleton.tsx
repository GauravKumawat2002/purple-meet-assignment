import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { DashboardShellSkeleton } from "./dashboardShell.skeleton";

/** Reserves the four summary cards and two call lists while bookings load. */
export function DashboardPanelsSkeleton() {
	return (
		<LoadingStatus label="Loading booking summary">
			<div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
				{[0, 1, 2, 3].map((item) => (
					<div className="panel min-h-[110px] p-5" key={item}>
						<SkeletonBlock className="h-2.5 w-[90px]" />
						<SkeletonBlock className="mt-2.5 h-[22px] w-[60px]" />
					</div>
				))}
			</div>
			<div className="mt-6 grid gap-4 md:grid-cols-2">
				{[0, 1].map((item) => (
					<div className="panel grid content-start gap-3 p-5 md:min-h-[380px]" key={item}>
						{[0, 1, 2, 3, 4, 5].map((line) => (
							<SkeletonBlock className={line % 2 ? "h-2.5 w-[220px]" : "h-2.5 w-80"} key={line} />
						))}
					</div>
				))}
			</div>
		</LoadingStatus>
	);
}

/** Mirrors the creator dashboard greeting and live booking summary. */
export function DashboardHomeSkeleton() {
	return (
		<DashboardShellSkeleton>
			<SkeletonBlock className="h-[31px] w-60" />
			<SkeletonBlock className="mt-6 h-[18px] w-[310px]" />
			<DashboardPanelsSkeleton />
		</DashboardShellSkeleton>
	);
}
