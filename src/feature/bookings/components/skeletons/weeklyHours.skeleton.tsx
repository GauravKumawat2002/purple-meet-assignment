import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Matches the weekly hours panel, including one schedule row for each day. */
export function WeeklyHoursSkeleton() {
	return (
		<div className="panel min-w-0 p-4 sm:p-6">
			<SkeletonBlock className="h-5 w-24" />
			<SkeletonBlock className="mt-2 h-3.5 w-[95%]" />
			<SkeletonBlock className="mt-1 h-3.5 w-2/3" />
			<div className="mt-4 divide-y divide-line">
				{[0, 1, 2, 3, 4, 5, 6].map((day) => (
					<div key={day} className="grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 sm:grid-cols-[142px_minmax(0,1fr)_auto]">
						<div className="flex items-center gap-3">
							<SkeletonBlock className="size-5 rounded" />
							<SkeletonBlock className="h-3.5 w-16" />
						</div>
						<SkeletonBlock className="col-span-2 row-start-2 h-7 w-32 sm:col-span-1 sm:row-start-1" />
						<SkeletonBlock className="col-start-2 row-start-1 h-3 w-8 sm:col-start-3" />
					</div>
				))}
			</div>
			<SkeletonBlock className="mt-5 h-12 w-full rounded-[10px]" />
		</div>
	);
}
