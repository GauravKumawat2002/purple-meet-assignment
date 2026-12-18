import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Reserves the verification heading, one-time-code cells and submit action. */
export function VerificationFormSkeleton() {
	return (
		<>
			<h1 id="auth-title" className="sr-only">Phone verification</h1>
			<LoadingStatus label="Loading verification form">
				<div className="grid grid-cols-1 gap-6 px-6 py-9 sm:px-12 sm:py-12">
					<DesignIconSkeleton />
					<div className="grid gap-2">
						<SkeletonBlock className="h-6 w-48" />
						<SkeletonBlock className="h-4 w-full max-w-64" />
					</div>
					<div className="grid grid-cols-6 gap-2 sm:flex sm:justify-between">
						{[0, 1, 2, 3, 4, 5].map((digit) => (
							<SkeletonBlock key={digit} className="h-12 w-full rounded-lg sm:size-14" />
						))}
					</div>
					<SkeletonBlock className="mx-auto h-3 w-52" />
					<SkeletonBlock className="h-12 w-full rounded-lg" />
				</div>
			</LoadingStatus>
		</>
	);
}
