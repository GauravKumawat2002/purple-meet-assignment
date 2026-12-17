import type { ReactNode } from "react";

/** Passes through loading content for the layout's nonvisual provider layer. */
export function AppProvidersSkeleton({ children }: { children: ReactNode }) {
	return <>{children}</>;
}
