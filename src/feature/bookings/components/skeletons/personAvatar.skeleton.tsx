import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";

/** Reserves an avatar's circular footprint in CSS pixels. */
export function PersonAvatarSkeleton({ size = 32 }: { size?: number }) {
	return <SkeletonBlock className="rounded-full" style={{ width: size, height: size }} />;
}
