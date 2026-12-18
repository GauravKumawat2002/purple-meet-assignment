import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Matches the four booking statistic cards without rendering interim counts. */
export function BookingStatsSkeleton() {
	return (
		<div className="mt-8 grid grid-cols-2 gap-3 border-b border-line pb-[23px] sm:gap-6 xl:mr-[7px] xl:grid-cols-4">
			{[0, 1, 2, 3].map((item) => (
				<div key={item} className="panel min-h-[134px] rounded-[8px] p-2.5">
					<div className="flex min-h-[64px] items-start gap-2 rounded-[4px] bg-[#f3f3f3] p-2">
						<DesignIconSkeleton size={20} />
						<div className="grid min-w-0 gap-1">
							<SkeletonBlock className="h-4 w-24" />
							<SkeletonBlock className="h-[18px] w-9" />
						</div>
					</div>
					<SkeletonBlock className="mt-5 h-5 w-32" />
				</div>
			))}
		</div>
	);
}
