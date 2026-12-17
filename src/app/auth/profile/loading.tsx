import { AuthScreenSkeleton } from "@/feature/auth/components/skeletons/authScreen.skeleton";

/** Renders the route's composed skeleton during navigation. */
export default function LoadingCreatorProfile() {
	return <AuthScreenSkeleton variant="profile" />;
}
