import { SkeletonBlock } from "./skeletonBlock";

/** Reserves the icon's square footprint in CSS pixels. */
export function DesignIconSkeleton({ size = 16 }: { size?: number }) {
	return <SkeletonBlock className="rounded-[4px]" style={{ width: size, height: size }} />;
}
