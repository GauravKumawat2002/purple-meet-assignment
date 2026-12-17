import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreatorAccess } from "@/feature/auth/components/creatorAccess";
import { BookingsScreen } from "@/feature/bookings/components/bookingsScreen";

export const metadata: Metadata = { title: "Bookings" };

/** Reads the selected booking tab and optional lobby link from the URL. */
async function BookingRoute({
	searchParams,
}: Pick<PageProps<"/bookings">, "searchParams">) {
	const { tab, lobby } = await searchParams;
	return (
		<CreatorAccess>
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
		<Suspense
			fallback={
				<p className="p-8">
					Loading bookings… <Link href="/">Home</Link>
				</p>
			}
		>
			<BookingRoute searchParams={searchParams} />
		</Suspense>
	);
}
