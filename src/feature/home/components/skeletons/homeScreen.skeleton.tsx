import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Preserves the landing header, hero and media area during navigation. */
export function HomeScreenSkeleton({ isBackdrop = false }: { isBackdrop?: boolean }) {
	const frame = (
		<div className="min-h-[max(100dvh,1396px)] bg-[#fafafa]">
			<div className="relative flex min-h-[65px] items-center justify-between gap-4 bg-[#f5f5f5] px-4 sm:px-6">
				<SkeletonBlock className="h-6 w-[74px] rounded-none sm:w-[110px]" />
				<div className="hidden gap-8 md:flex lg:absolute lg:left-[29%]">
					{[0, 1, 2, 3].map((item) => <SkeletonBlock key={item} className="h-3.5 w-10" />)}
				</div>
				<div className="flex items-center gap-4 sm:gap-6">
					<SkeletonBlock className="h-3.5 w-10" />
					<SkeletonBlock className="h-9 w-28 sm:w-32" />
				</div>
			</div>
			<div className="mx-auto grid justify-items-center px-4 pt-24">
				<SkeletonBlock className="h-3 w-48" />
				<SkeletonBlock className="mt-5 h-10 w-full max-w-[660px] sm:h-14" />
				<SkeletonBlock className="mt-6 h-4 w-11/12 max-w-[550px]" />
				<SkeletonBlock className="mt-2 h-4 w-2/3 max-w-[380px]" />
				<div className="mt-5 flex gap-3">
					<SkeletonBlock className="h-11 w-28" />
					<SkeletonBlock className="h-11 w-28" />
				</div>
				<SkeletonBlock className="mt-5 aspect-[50/23] w-full max-w-[1000px] rounded-none" />
			</div>
		</div>
	);
	return isBackdrop ? frame : <LoadingStatus label="Loading home page">{frame}</LoadingStatus>;
}
