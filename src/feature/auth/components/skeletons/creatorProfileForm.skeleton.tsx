import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Reserves the creator profile heading, avatar picker and profile fields. */
export function CreatorProfileFormSkeleton() {
	return (
		<div className="grid gap-6 px-6 py-10 sm:px-10 sm:py-12">
			<div className="grid justify-items-center">
				<SkeletonBlock className="h-8 w-56" />
				<SkeletonBlock className="mt-6 h-4 w-64" />
			</div>
			<div className="grid justify-items-center gap-2">
				<SkeletonBlock className="size-[90px] rounded-full" />
				<SkeletonBlock className="h-3 w-24" />
			</div>
			<div className="grid grid-cols-2 gap-3">
				{[0, 1].map((field) => (
					<div key={field} className="grid gap-1">
						<SkeletonBlock className="h-3 w-16" />
						<SkeletonBlock className="h-14 w-full rounded-lg" />
					</div>
				))}
			</div>
			<div className="grid gap-1">
				<SkeletonBlock className="h-3 w-20" />
				<SkeletonBlock className="h-14 w-full rounded-lg" />
			</div>
			<SkeletonBlock className="mx-auto h-3 w-3/4" />
			<SkeletonBlock className="h-12 w-full rounded-lg" />
		</div>
	);
}
