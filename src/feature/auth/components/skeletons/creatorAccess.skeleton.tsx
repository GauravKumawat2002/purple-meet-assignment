import type { ReactNode } from "react";

/** Shows the requested workspace's route skeleton while session and profile checks run. */
export function CreatorAccessSkeleton({ children }: { children: ReactNode }) {
	return <>{children}</>;
}
