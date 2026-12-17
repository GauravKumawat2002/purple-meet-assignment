import type { CSSProperties } from "react";

/** Draws a decorative placeholder that respects the user's motion preference. */
export function SkeletonBlock({ className, style }: { className: string; style?: CSSProperties }) {
	return (
		<span
			aria-hidden="true"
			className={`skeleton-block motion-safe:animate-pulse ${className}`}
			style={style}
		/>
	);
}
