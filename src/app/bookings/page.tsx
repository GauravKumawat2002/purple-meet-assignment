import type { Metadata } from "next";
import { Suspense } from "react";
import { CreatorAccess } from "@/feature/auth/components/creatorAccess";
import { BookingsScreen } from "@/feature/bookings/components/bookingsScreen";
import { BookingsScreenSkeleton } from "@/feature/bookings/components/skeletons/bookingsScreen.skeleton";
import LoadingBookings from "./loading";

export const metadata: Metadata = { title: "Bookings" };

/** Reads the selected booking tab and optional lobby link from the URL. */
async function BookingRoute({
	searchParams,
}: Pick<PageProps<"/bookings">, "searchParams">) {
	const { tab, lobby } = await searchParams;
	return (
		<CreatorAccess fallback={<BookingsScreenSkeleton showBrandControls={tab === "brands"} />}>
			<BookingsScreen
				initialTab={tab === "brands" ? "brands" : "fans"}
				initialLobby={typeof lobby === "string" ? lobby : undefined}
			/>
		</CreatorAccess>
	);
}

/** Opens the authenticated creator's booking dashboard. */
export default function BookingsPage({ searchParams }: PageProps<"/bookings">) {
	return (
		<Suspense fallback={<LoadingBookings />}>
			<BookingRoute searchParams={searchParams} />
		</Suspense>
	);
}
