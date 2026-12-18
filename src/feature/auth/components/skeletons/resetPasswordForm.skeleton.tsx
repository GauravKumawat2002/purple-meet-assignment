import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Preserves the recovery panel and both password fields while the route loads. */
export function ResetPasswordFormSkeleton() {
	return (
		<LoadingStatus label="Loading password recovery">
			<div className="grid min-h-dvh place-items-center p-4">
				<div className="panel w-full max-w-[560px] p-8 sm:p-12">
					<SkeletonBlock className="h-6 w-full max-w-56" />
					<div className="mt-5 grid gap-4">
						{[0, 1].map((field) => (
							<div key={field} className="grid gap-1">
								<SkeletonBlock className="h-3.5 w-28" />
								<SkeletonBlock className="h-[50px] w-full rounded-lg" />
								{field === 0 && <SkeletonBlock className="mt-1 h-4 w-3/4" />}
							</div>
						))}
						<SkeletonBlock className="h-9 w-full rounded-[10px]" />
					</div>
				</div>
			</div>
		</LoadingStatus>
	);
}
