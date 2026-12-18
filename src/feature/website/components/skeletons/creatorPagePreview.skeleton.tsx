import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Mirrors the website preview's browser bar, creator profile, feed and offers. */
export function CreatorPagePreviewSkeleton() {
	return (
		<div className="panel min-w-0 overflow-hidden shadow-[0_7px_24px_#18171d12]">
			<div className="flex h-[43px] items-center gap-2 bg-[#f0efec] px-4">
				{[0, 1, 2].map((dot) => <SkeletonBlock key={dot} className="size-2 rounded-full" />)}
				<SkeletonBlock className="ml-2 h-5 w-38 rounded-full" />
			</div>
			<div className="h-[min(64dvh,718px)] min-h-[470px] overflow-hidden">
				<div className="flex h-10 items-center gap-4 border-b border-line px-[21px]">
					<SkeletonBlock className="h-2.5 w-8" />
					<SkeletonBlock className="h-2.5 w-10" />
					<SkeletonBlock className="ml-auto h-2.5 w-8" />
					<SkeletonBlock className="h-6 w-14" />
				</div>
				<div className="grid gap-3 p-3 sm:grid-cols-[1fr_1.45fr_.8fr] sm:p-6 xl:px-[42px] xl:pt-7">
					<div className="min-w-0">
						<div className="overflow-hidden rounded-[12px] bg-[#f0efec]">
							<SkeletonBlock className="aspect-[.96] w-full rounded-none" />
							<div className="relative -mt-7 grid justify-items-center gap-2 px-2 pb-3">
								<SkeletonBlock className="size-[60px] rounded-full border-2 border-paper" />
								<SkeletonBlock className="h-3.5 w-20" />
								<SkeletonBlock className="h-2 w-full" />
								<SkeletonBlock className="h-2 w-2/3" />
								<SkeletonBlock className="h-6 w-24" />
							</div>
						</div>
						<div className="mt-3 flex gap-1.5 rounded-xl bg-[#f0efec] p-2">
							{[0, 1, 2].map((item) => <SkeletonBlock key={item} className="size-7 rounded-full" />)}
						</div>
					</div>
					<div className="grid min-w-0 content-start gap-2">
						<div className="flex flex-wrap gap-1">
							{[0, 1, 2].map((filter) => <SkeletonBlock key={filter} className="h-5 w-12 rounded-full" />)}
						</div>
						{[0, 1].map((post) => (
							<div key={post} className="grid gap-2 border-b border-line pb-3">
								<SkeletonBlock className="h-2.5 w-20" />
								<SkeletonBlock className="aspect-[1.6] w-full rounded-[9px]" />
								<SkeletonBlock className="h-2 w-full" />
								<SkeletonBlock className="h-2 w-3/4" />
							</div>
						))}
					</div>
					<div className="grid content-start gap-3">
						<SkeletonBlock className="h-[154px] w-full rounded-[14px]" />
						<SkeletonBlock className="h-3 w-20" />
						<SkeletonBlock className="h-20 w-full rounded-lg" />
						<SkeletonBlock className="h-20 w-full rounded-lg" />
					</div>
				</div>
			</div>
		</div>
	);
}
