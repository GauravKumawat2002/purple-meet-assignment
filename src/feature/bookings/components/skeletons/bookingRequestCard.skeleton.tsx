import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Mirrors the request card's identity, response deadline, time and actions. */
export function BookingRequestCardSkeleton() {
	return (
		<div className="panel grid gap-3.5 p-4 sm:p-5">
			<div className="flex min-h-12 items-start justify-between gap-3">
				<div className="flex min-w-0 gap-2.5">
					<PersonAvatarSkeleton size={24} />
					<div className="grid min-w-0 gap-1.5">
						<SkeletonBlock className="h-4 w-28" />
						<SkeletonBlock className="h-3.5 w-32" />
					</div>
				</div>
				<div className="grid justify-items-end gap-1">
					<SkeletonBlock className="h-4 w-12" />
					<SkeletonBlock className="h-[20px] w-16 rounded-full sm:w-24" />
				</div>
			</div>
			<div className="flex min-h-[17px] items-center gap-1.5">
				<DesignIconSkeleton size={14} />
				<SkeletonBlock className="h-3.5 w-36" />
			</div>
			<div className="flex min-h-[35px] flex-wrap items-center justify-between gap-2">
				<SkeletonBlock className="h-3.5 w-20" />
				<div className="flex gap-2">
					<SkeletonBlock className="h-8 w-[68px] rounded-[10px]" />
					<SkeletonBlock className="h-8 w-[68px] rounded-[10px]" />
				</div>
			</div>
		</div>
	);
}
