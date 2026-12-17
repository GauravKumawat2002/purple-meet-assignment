import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Preserves the inline publication card or fixed footer pill during website lookup. */
export function BookingLinkPillSkeleton({ compact = false }: { compact?: boolean }) {
	return (
		<div className={compact
			? "panel fixed right-4 bottom-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-3 rounded-xl px-4 py-2 shadow-lg sm:right-8 sm:bottom-6"
			: "panel grid gap-3 p-5"}>
			<div className="grid gap-1">
				<SkeletonBlock className={compact ? "h-3 w-20" : "h-4 w-24"} />
				<div className="flex items-center gap-1.5">
					<DesignIconSkeleton />
					<SkeletonBlock className="h-3 w-28" />
				</div>
			</div>
			<SkeletonBlock className="h-8 w-24 rounded-full" />
		</div>
	);
}
