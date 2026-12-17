import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Holds the public request fields in place while the visitor's session is checked. */
export function PublicBookingRequestSkeleton() {
	return (
		<LoadingStatus label="Checking your session">
			<div className="mt-3 grid gap-4">
				{[0, 1, 2].map((field) => (
					<div key={field} className="grid gap-1">
						<SkeletonBlock className="h-3.5 w-28" />
						<SkeletonBlock className={field === 2 ? "h-20 w-full" : "h-[50px] w-full"} />
					</div>
				))}
				<SkeletonBlock className="h-9 w-40 rounded-[10px]" />
			</div>
		</LoadingStatus>
	);
}

/** Mirrors the public creator heading, weekly hours and request panel. */
export function PublicBookingScreenSkeleton() {
	return (
		<LoadingStatus label="Loading booking page">
			<div className="mx-auto grid max-w-[780px] gap-5 p-5 sm:p-10">
				<div>
					<SkeletonBlock className="h-4 w-24" />
					<SkeletonBlock className="mt-3 h-9 w-80" />
					<SkeletonBlock className="mt-2 h-4 w-96" />
				</div>
				<div className="panel grid gap-4 p-5">
					<SkeletonBlock className="h-6 w-28" />
					<div className="grid gap-2">
						{[0, 1, 2, 3, 4, 5, 6].map((day) => (
							<div key={day} className="flex justify-between gap-2 border-b border-line pb-2">
								<SkeletonBlock className="h-5 w-20" />
								<SkeletonBlock className={day < 5 ? "h-5 w-36" : "h-5 w-20"} />
							</div>
						))}
					</div>
				</div>
				<div className="panel p-5">
					<SkeletonBlock className="h-6 w-32" />
					<SkeletonBlock className="mt-3 h-9 w-44 rounded-[10px]" />
				</div>
			</div>
		</LoadingStatus>
	);
}
