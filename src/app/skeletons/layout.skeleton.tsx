import type { ReactNode } from "react";
import { AppProvidersSkeleton } from "@/components/skeletons/appProviders.skeleton";

/** Composes the loading outlet inside the document already mounted by the root layout. */
export function RootLayoutSkeleton({ children }: { children: ReactNode }) {
	return <AppProvidersSkeleton>{children}</AppProvidersSkeleton>;
}
