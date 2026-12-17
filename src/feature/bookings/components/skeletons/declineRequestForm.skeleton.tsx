import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialog } from "@/components/surfaceDialog";

/** Preserves the decline reason controls and message field while the form loads. */
export function DeclineRequestFormSkeleton({ onClose }: { onClose: () => void }) {
	return (
		<SurfaceDialog titleId="decline-loading-title" onClose={onClose} className="decline-request-dialog">
			<h2 id="decline-loading-title" className="sr-only">Decline booking request</h2>
			<LoadingStatus label="Loading decline form">
				<div className="grid gap-[18px] p-6 sm:p-7">
					<div className="grid gap-[3px]">
						<SkeletonBlock className="h-[25px] w-56" />
						<SkeletonBlock className="h-[17px] w-72" />
					</div>
					<div className="grid gap-2">
						<SkeletonBlock className="h-[17px] w-16" />
						<div className="flex flex-wrap gap-2">
							{["sm:w-[154px]", "sm:w-[155px]", "sm:w-[166px]", "sm:w-[61px]"].map((width) => (
								<SkeletonBlock key={width} className={`h-[33px] w-24 rounded-full ${width}`} />
							))}
						</div>
					</div>
					<div className="grid gap-1.5">
						<SkeletonBlock className="h-[17px] w-40" />
						<SkeletonBlock className="h-[17px] w-64" />
						<SkeletonBlock className="h-[91px] w-full rounded-lg" />
					</div>
					<SkeletonBlock className="h-9 w-3/4" />
					<SkeletonBlock className="h-[37px] w-full rounded-[10px]" />
					<div className="flex justify-end gap-2.5">
						<SkeletonBlock className="h-[42px] w-[85px] rounded-[10px]" />
						<SkeletonBlock className="h-10 w-[142px] rounded-[10px]" />
					</div>
				</div>
			</LoadingStatus>
		</SurfaceDialog>
	);
}
