import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Preserves the upcoming call notice while the creator's bookings resolve. */
export function UpcomingCallNoticeSkeleton({ className }: { className: string }) {
	return (
		<LoadingStatus label="Checking for upcoming calls">
			<div className={className}>
				<div className="flex gap-3">
					<PersonAvatarSkeleton size={40} />
					<div className="grid min-w-0 grow gap-1">
						<SkeletonBlock className="h-3.5 w-20" />
						<SkeletonBlock className="h-5 w-48" />
						<SkeletonBlock className="h-4 w-32" />
					</div>
				</div>
				<div className="mt-3 grid grid-cols-2 gap-2">
					<SkeletonBlock className="h-[35px] w-full rounded-[10px]" />
					<SkeletonBlock className="h-[35px] w-full rounded-[10px]" />
				</div>
			</div>
		</LoadingStatus>
	);
}
