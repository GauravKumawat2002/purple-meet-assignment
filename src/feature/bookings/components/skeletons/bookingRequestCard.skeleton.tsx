import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Mirrors the request card's identity, response deadline, message and actions. */
export function BookingRequestCardSkeleton() {
	return (
		<div className="panel grid gap-3 p-4 sm:p-5">
			<div className="flex items-start justify-between gap-3">
				<div className="flex min-w-0 gap-2.5">
					<PersonAvatarSkeleton />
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
			<div className="flex items-center gap-1.5">
				<DesignIconSkeleton size={14} />
				<SkeletonBlock className="h-3.5 w-36" />
			</div>
			<SkeletonBlock className="h-3.5 w-[85%]" />
			<div className="flex flex-wrap items-center justify-between gap-2">
				<SkeletonBlock className="h-3.5 w-20" />
				<div className="flex gap-2">
					<SkeletonBlock className="h-8 w-[68px] rounded-[10px]" />
					<SkeletonBlock className="h-8 w-[68px] rounded-[10px]" />
				</div>
			</div>
		</div>
	);
}
