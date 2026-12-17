import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialog } from "@/components/surfaceDialog";

/** Preserves the decline reason controls and message field while the form loads. */
export function DeclineRequestFormSkeleton({ onClose }: { onClose: () => void }) {
	return (
		<SurfaceDialog titleId="decline-loading-title" onClose={onClose}>
			<h2 id="decline-loading-title" className="sr-only">Decline booking request</h2>
			<LoadingStatus label="Loading decline form">
				<div className="grid gap-4 p-6 sm:p-7">
					<div className="grid gap-2">
						<SkeletonBlock className="h-6 w-56" />
						<SkeletonBlock className="h-4 w-72" />
					</div>
					<div className="grid gap-2">
						<SkeletonBlock className="h-4 w-16" />
						<div className="flex flex-wrap gap-2">
							{[0, 1, 2, 3].map((item) => <SkeletonBlock key={item} className="h-8 w-24 rounded-full" />)}
						</div>
					</div>
					<div className="grid gap-1">
						<SkeletonBlock className="h-4 w-40" />
						<SkeletonBlock className="h-[88px] w-full rounded-lg" />
					</div>
					<SkeletonBlock className="h-8 w-3/4" />
					<SkeletonBlock className="h-10 w-full rounded-[10px]" />
					<div className="flex justify-end gap-2">
						<SkeletonBlock className="h-9 w-20 rounded-[10px]" />
						<SkeletonBlock className="h-9 w-32 rounded-[10px]" />
					</div>
				</div>
			</LoadingStatus>
		</SurfaceDialog>
	);
}
