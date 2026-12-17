import type { ReactNode } from "react";
import { DesignIconSkeleton } from "./designIcon.skeleton";

/** Mirrors the centered dialog frame on the server while the interactive dialog loads. */
export function SurfaceDialogSkeleton({
	children,
	maxWidth = 560,
	className = "",
}: {
	children: ReactNode;
	maxWidth?: number;
	className?: string;
}) {
	return (
		<div className="absolute inset-0 grid place-items-center bg-paper/45 p-3">
			<div
				className={`relative max-h-[calc(100dvh-24px)] w-full overflow-hidden bg-paper shadow-xl ${className}`}
				style={{ maxWidth }}
			>
				<div className="absolute top-4 right-4"><DesignIconSkeleton /></div>
				{children}
			</div>
		</div>
	);
}
