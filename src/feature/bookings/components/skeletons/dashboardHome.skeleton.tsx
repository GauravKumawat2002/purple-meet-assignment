import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { DashboardShellSkeleton } from "./dashboardShell.skeleton";

/** Mirrors the creator dashboard greeting and navigation action. */
export function DashboardHomeSkeleton() {
	return (
		<DashboardShellSkeleton>
			<LoadingStatus label="Loading creator dashboard">
				<SkeletonBlock className="h-9 w-60" />
				<SkeletonBlock className="mt-1 h-4 w-[310px]" />
				<SkeletonBlock className="mt-5 h-9 w-32 rounded-[10px]" />
			</LoadingStatus>
		</DashboardShellSkeleton>
	);
}
