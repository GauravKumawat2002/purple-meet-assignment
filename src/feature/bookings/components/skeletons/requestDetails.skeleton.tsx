import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Keeps the request drawer dismissible while its first open loads the details component. */
export function RequestDetailsSkeleton({ onClose }: { onClose: () => void }) {
	return (
		<SurfaceDialog titleId="request-loading-title" onClose={onClose} maxWidth={500} placement="right" className="request-details-dialog bg-white">
			<h2 id="request-loading-title" className="sr-only">Booking request details</h2>
			<LoadingStatus label="Loading request details">
				<div className="flex min-h-dvh flex-col p-5 sm:p-7">
					<div className="flex items-start gap-3.5 border-b border-line pb-5">
						<PersonAvatarSkeleton size={52} />
						<div className="grid grow gap-1">
							<SkeletonBlock className="h-[25px] w-36" />
							<SkeletonBlock className="h-[17px] w-48" />
							<SkeletonBlock className="h-[22px] w-40 rounded-full" />
						</div>
						<DesignIconSkeleton size={20} />
					</div>
					<div className="my-5 grid gap-4">
						{[0, 1, 2].map((row) => (
							<div key={row} className="flex items-start gap-2.5">
								<DesignIconSkeleton size={18} />
								<div className="grid gap-1">
									<SkeletonBlock className="h-3 w-12" />
									<SkeletonBlock className="h-4 w-36" />
								</div>
							</div>
						))}
					</div>
					<SkeletonBlock className="mb-4 h-20 w-full rounded-[14px]" />
					<div className="mt-auto flex justify-end gap-2.5 border-t border-line pt-4">
						<SkeletonBlock className="h-[42px] w-[89px] rounded-[10px]" />
						<SkeletonBlock className="h-10 w-[84px] rounded-[10px]" />
					</div>
				</div>
			</LoadingStatus>
		</SurfaceDialog>
	);
}
