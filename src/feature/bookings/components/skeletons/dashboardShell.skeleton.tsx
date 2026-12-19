import type { ReactNode } from "react";
import { DesignIconSkeleton } from "@/components/skeletons/designIcon.skeleton";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { PersonAvatarSkeleton } from "./personAvatar.skeleton";

/** Preserves the creator website row until the account is known. */
export function DashboardWebsiteLinkSkeleton() {
	return (
		<div aria-hidden="true" className="panel flex min-h-[54px] items-center gap-3 rounded-[10px] px-2.5">
			<PersonAvatarSkeleton />
			<div className="min-w-0 grow"><SkeletonBlock className="h-3 w-28" /></div>
			<DesignIconSkeleton />
		</div>
	);
}

/** Reserves the account card's name, email and avatar while session data loads. */
export function DashboardAccountSkeleton() {
	return (
		<div aria-hidden="true" className="panel flex min-h-[63px] items-center gap-2.5 rounded-[12px] p-2.5">
			<PersonAvatarSkeleton />
			<div className="grid min-w-0 grow gap-1">
				<SkeletonBlock className="h-3.5 w-24" />
				<SkeletonBlock className="h-2.5 w-32" />
			</div>
			<DesignIconSkeleton size={13} />
		</div>
	);
}

/** Mirrors the desktop dashboard sidebar, mobile bar and outlet spacing. */
export function DashboardShellSkeleton({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[266px_minmax(0,1fr)]">
			<div aria-hidden="true" className="flex min-h-[58px] items-center justify-between border-b border-line bg-wash px-4 lg:hidden">
				<div className="flex items-center gap-2">
					<DesignIconSkeleton size={24} />
					<SkeletonBlock className="h-4 w-24" />
				</div>
				<SkeletonBlock className="h-9 w-16 rounded-[10px]" />
			</div>
			<div aria-hidden="true" className="hidden min-h-0 min-w-0 flex-col gap-5 border-r border-[#f0eeeb] bg-[#f5f6f9] pr-5 pl-[21px] py-[25px] lg:sticky lg:top-0 lg:flex lg:h-[min(100dvh,1024px)] lg:overflow-hidden">
				<div className="flex items-center gap-2">
					<DesignIconSkeleton size={24} />
					<SkeletonBlock className="h-4 w-24" />
				</div>
				<div className="grid gap-3">
					<SkeletonBlock className="h-4 w-20" />
					<DashboardWebsiteLinkSkeleton />
				</div>
				<div className="grid gap-6">
					{[4, 3, 2].map((rows) => (
						<div key={rows} className="px-2.5">
							<SkeletonBlock className="mb-2 h-4 w-14" />
							{Array.from({ length: rows }, (_, row) => (
								<div key={row} className="flex h-11 items-center gap-2">
									<DesignIconSkeleton size={18} />
									<SkeletonBlock className={row === 0 ? "h-4 w-20" : "h-4 w-28"} />
								</div>
							))}
						</div>
					))}
				</div>
				<div className="mt-auto"><DashboardAccountSkeleton /></div>
			</div>
			<div className="min-w-0 px-4 pt-8 pb-12 sm:px-8 xl:pr-[clamp(20px,100%+306px-100vw,40px)] xl:pl-[34px]">{children}</div>
		</div>
	);
}
