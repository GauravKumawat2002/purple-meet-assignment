import type { BookingSummary } from "@/types/api.types";

/** Draws the small camera or handset next to an already-labelled call mode. */
export function CallModeIcon({ mode, size = 13 }: { mode: BookingSummary["mode"]; size?: number }) {
	return (
		<svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className="shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
			{mode === "video" ? (
				<>
					<rect x="2" y="5" width="14" height="14" rx="2" />
					<path d="m16 10 6-4v12l-6-4" />
				</>
			) : (
				<path d="M3 6c0-1 .6-1.7 1.5-2L8 3l3 6-2.5 2c1 2 2.5 3.5 4.5 4.5l2-2.5 6 3-1 3.5c-.3 1-1 1.5-2 1.5C10 21 3 14 3 6Z" />
			)}
		</svg>
	);
}
