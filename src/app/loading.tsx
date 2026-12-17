import { HomeScreenSkeleton } from "@/feature/home/components/skeletons/homeScreen.skeleton";
import { RootLayoutSkeleton } from "./skeletons/layout.skeleton";

/** Renders the route's composed skeleton during navigation. */
export default function LoadingHome() {
	return <RootLayoutSkeleton><HomeScreenSkeleton /></RootLayoutSkeleton>;
}
