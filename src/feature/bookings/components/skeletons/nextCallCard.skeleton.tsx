import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Reserves the next call summary and lobby action in the dashboard sidebar. */
export function NextCallCardSkeleton() {
	return (
		<div className="grid gap-3.5 rounded-[15px] bg-ink p-5 [&_span]:bg-[#36343e]">
			<div className="flex items-center justify-between gap-2">
				<SkeletonBlock className="h-[22px] w-20 rounded-full" />
				<SkeletonBlock className="h-3 w-16" />
			</div>
			<div className="flex items-center gap-3">
				<PersonAvatarSkeleton size={40} />
				<div className="grid min-w-0 gap-1">
					<SkeletonBlock className="h-4 w-28" />
					<SkeletonBlock className="h-3 w-36" />
				</div>
			</div>
			<SkeletonBlock className="h-[33px] w-full rounded-[10px]" />
			<SkeletonBlock className="h-[14px] w-48" />
		</div>
	);
}
