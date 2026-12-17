import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { BookingRequestCardSkeleton } from "./bookingRequestCard.skeleton";
import { DashboardShellSkeleton } from "./dashboardShell.skeleton";

/** Mirrors the first-time booking hero and its two setup steps. */
export function BookingSetupScreenSkeleton() {
	return (
		<DashboardShellSkeleton>
			<LoadingStatus label="Loading booking setup">
				<div className="xl:ml-1.5 xl:pt-2">
					<SkeletonBlock className="h-9 w-32" />
					<SkeletonBlock className="mt-1 h-[18px] w-72" />
					<div className="mt-5 grid min-h-[404px] items-center gap-8 overflow-hidden rounded-3xl bg-ink px-6 py-10 sm:px-14 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
						<div className="max-w-[582px] [&_span]:bg-[#36343e]">
							<SkeletonBlock className="h-3 w-36" />
							<SkeletonBlock className="mt-5 h-9 w-[390px]" />
							<SkeletonBlock className="mt-2 h-9 w-[425px]" />
							<SkeletonBlock className="mt-[18px] h-4 w-full max-w-[520px]" />
							<SkeletonBlock className="mt-2 h-4 w-4/5" />
							<SkeletonBlock className="mt-3 h-12 w-40 rounded-[10px]" />
							<SkeletonBlock className="mt-4 h-3.5 w-72" />
						</div>
						<div className="hidden rotate-3 xl:block"><BookingRequestCardSkeleton /></div>
					</div>
					<div className="panel mt-5 min-h-[257px] rounded-[20px] p-6 sm:p-7">
						<SkeletonBlock className="h-4 w-56" />
						<div className="mt-[42px] grid gap-6 md:grid-cols-2">
							{[0, 1].map((item) => (
								<div key={item} className="grid gap-2">
									<SkeletonBlock className="size-8 rounded-lg" />
									<SkeletonBlock className="h-5 w-40" />
									<SkeletonBlock className="h-4 w-[92%]" />
									{item === 0 && <SkeletonBlock className="h-9 w-40 rounded-[10px]" />}
								</div>
							))}
						</div>
					</div>
				</div>
			</LoadingStatus>
		</DashboardShellSkeleton>
	);
}
