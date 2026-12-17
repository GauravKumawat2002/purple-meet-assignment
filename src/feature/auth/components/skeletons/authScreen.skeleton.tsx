import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialogSkeleton } from "@/components/skeletons/surfaceDialog.skeleton";
import { HomeScreenSkeleton } from "@/feature/home/components/skeletons/homeScreen.skeleton";
import { CreatorProfileFormSkeleton } from "./creatorProfileForm.skeleton";

/** Mirrors the social sign-in button stack while authentication methods resolve. */
export function AuthMethodsSkeleton() {
	return (
		<div className="grid gap-3 border-t border-line px-6 pt-8 pb-10 sm:px-12 sm:pb-12">
			{[0, 1].map((method) => (
				<div key={method} className="flex h-[42px] items-center justify-center gap-2 rounded-[12px] border border-line bg-[#fafaf8]">
					<DesignIconSkeleton size={20} />
					<SkeletonBlock className="h-4 w-28" />
				</div>
			))}
		</div>
	);
}

/** Mirrors the sign-in, sign-up or profile dialog over the loading landing page. */
export function AuthScreenSkeleton({ variant = "signIn" }: { variant?: "signIn" | "signUp" | "profile" }) {
	const isProfile = variant === "profile";
	const label = { signIn: "Loading sign in", signUp: "Loading sign up", profile: "Loading creator profile" }[variant];
	return (
		<LoadingStatus label={label}>
			<div className="fixed inset-0 overflow-hidden bg-paper">
				<div className={`-translate-y-[26px] ${isProfile ? "opacity-60 blur-[8px]" : "opacity-45 blur-[2px]"}`}>
					<HomeScreenSkeleton isBackdrop />
				</div>
				<SurfaceDialogSkeleton
					maxWidth={isProfile ? 440 : 560}
					className={`auth-dialog border border-line shadow-[0_6px_15px_#18171d1a] ${isProfile ? "auth-profile-dialog sm:translate-y-[43px]" : ""}`}
				>
					{isProfile ? <CreatorProfileFormSkeleton /> : (
						<>
							<div className="grid gap-6 px-6 py-8 sm:px-12 sm:pt-12">
								<div className="grid justify-items-center">
									<SkeletonBlock className="mb-6 size-[72px] rounded-full" />
									<SkeletonBlock className="h-6 w-64" />
									<SkeletonBlock className="mt-2 h-4 w-52" />
								</div>
								<div className="flex items-center justify-between gap-2">
									<SkeletonBlock className="h-4 w-12" />
									<SkeletonBlock className="h-4 w-28" />
								</div>
								<SkeletonBlock className="h-14 w-full rounded-lg" />
								<SkeletonBlock className="h-12 w-full rounded-lg" />
							</div>
							<AuthMethodsSkeleton />
						</>
					)}
				</SurfaceDialogSkeleton>
			</div>
		</LoadingStatus>
	);
}
