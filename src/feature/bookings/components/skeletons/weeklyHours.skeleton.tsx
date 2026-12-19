import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Matches the weekly hours panel, including one schedule row for each day. */
export function WeeklyHoursSkeleton() {
	return (
		<div className="panel min-w-0 p-4 sm:p-6">
			<SkeletonBlock className="h-[21px] w-24" />
			<SkeletonBlock className="mt-1 h-4 w-[95%]" />
			<SkeletonBlock className="mt-1 h-4 w-2/3" />
			<div className="mt-[18px] divide-y divide-line">
				{[0, 1, 2, 3, 4, 5, 6].map((day) => (
					<div key={day} className="grid min-h-[58px] last:min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 sm:grid-cols-[144px_minmax(0,1fr)_auto]">
						<div className="flex items-center gap-4">
							<SkeletonBlock className="size-5 rounded" />
							<SkeletonBlock className="h-3.5 w-16" />
						</div>
						<SkeletonBlock className="col-span-2 row-start-2 h-[33px] w-32 sm:col-span-1 sm:row-start-1" />
						<SkeletonBlock className="col-start-2 row-start-1 h-3 w-8 sm:col-start-3" />
					</div>
				))}
			</div>
			<SkeletonBlock className="mt-[18px] h-[60px] w-full rounded-[10px]" />
		</div>
	);
}
