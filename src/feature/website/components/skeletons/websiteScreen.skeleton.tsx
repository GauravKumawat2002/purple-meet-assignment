import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { websiteColors, websiteFonts } from "../../data/websitePreview.data";
import { CreatorPagePreviewSkeleton } from "./creatorPagePreview.skeleton";

/** Matches the website preview, color and font pickers, and onboarding actions. */
export function WebsiteScreenSkeleton() {
	return (
		<LoadingStatus label="Loading your website">
			<div className="mx-auto max-w-[1440px] px-4 pt-10 pb-14 sm:px-8 xl:px-12">
				<div className="mb-[42px] grid justify-items-center gap-1">
					<SkeletonBlock className="h-9 w-64" />
					<SkeletonBlock className="h-[18px] w-96" />
				</div>
				<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5625fr)_minmax(300px,1fr)] xl:grid-cols-[800fr_512fr] xl:gap-[23px] xl:pr-[9px]">
					<CreatorPagePreviewSkeleton />
					<div className="grid gap-[13px] lg:pt-1">
						<div className="panel grid content-start gap-6 p-6 shadow-[0_4px_16px_#18171d10] sm:p-7 lg:min-h-[574px]">
							<SkeletonBlock className="h-6 w-36" />
							<SkeletonBlock className="-mt-1 h-4 w-full" />
							<div>
								<SkeletonBlock className="mb-5 h-4 w-14" />
								<div className="flex flex-wrap gap-4">
									{websiteColors.map(({ label }) => (
										<div key={label} className="grid w-12 justify-items-center gap-1.5 pt-1.5">
											<SkeletonBlock className="size-9 rounded-full" />
											<SkeletonBlock className="h-3 w-8" />
										</div>
									))}
								</div>
							</div>
							<div className="grid gap-2">
								<SkeletonBlock className="mb-2 h-4 w-12" />
								{websiteFonts.map(({ label }) => <SkeletonBlock key={label} className="h-[48px] w-full rounded-[10px]" />)}
							</div>
						</div>
						<div className="panel grid gap-4 p-6 sm:p-7 lg:min-h-[172px]">
							{[0, 1, 2].map((item) => (
								<div key={item} className="flex items-center gap-2">
									<DesignIconSkeleton size={19} />
									<SkeletonBlock className="h-4 w-64" />
								</div>
							))}
						</div>
					</div>
				</div>
				<div className="mt-[42px] flex flex-wrap gap-[17px]">
					<SkeletonBlock className="h-16 w-[200px] rounded-[10px] sm:w-[278px]" />
					<SkeletonBlock className="h-16 w-[170px] rounded-[10px] sm:w-[217px]" />
				</div>
			</div>
		</LoadingStatus>
	);
}
