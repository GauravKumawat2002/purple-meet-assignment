import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialog } from "@/components/surfaceDialog";

/** Mirrors the blackout date form's calendar, note and actions. */
export function UnavailableDateFormSkeleton({ onClose }: { onClose: () => void }) {
	return (
		<SurfaceDialog titleId="unavailable-date-loading-title" onClose={onClose} className="unavailable-date-dialog">
			<h2 id="unavailable-date-loading-title" className="sr-only">Unavailable dates</h2>
			<LoadingStatus label="Loading unavailable dates form">
				<div className="grid gap-[18px] p-5 sm:p-7">
					<div className="grid gap-2">
						<SkeletonBlock className="h-6 w-48" />
						<SkeletonBlock className="h-4 w-72" />
					</div>
					<div className="panel p-4">
						<div className="mb-3 flex items-center justify-between">
							<SkeletonBlock className="size-8 rounded-[10px]" />
							<SkeletonBlock className="h-4 w-28" />
							<SkeletonBlock className="size-8 rounded-[10px]" />
						</div>
						<div className="grid grid-cols-7 justify-items-center gap-1.5">
							{Array.from({ length: 7 }, (_, day) => <SkeletonBlock key={day} className="my-1 h-3 w-5" />)}
							{Array.from({ length: 35 }, (_, date) => <SkeletonBlock key={date} className="size-9 rounded-lg" />)}
						</div>
					</div>
					<SkeletonBlock className="h-9 w-full rounded-lg" />
					<div className="flex justify-end gap-2">
						<SkeletonBlock className="h-9 w-20 rounded-[10px]" />
						<SkeletonBlock className="h-9 w-28 rounded-[10px]" />
					</div>
				</div>
			</LoadingStatus>
		</SurfaceDialog>
	);
}
