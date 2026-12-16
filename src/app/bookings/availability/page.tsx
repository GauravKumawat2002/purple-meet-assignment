import type { Metadata } from "next";
import { CreatorAccess } from "@/feature/auth/components/creatorAccess";
import { AvailabilityScreen } from "@/feature/bookings/components/availabilityScreen";

export const metadata: Metadata = { title: "Availability and pricing" };

/** Opens the booking availability and pricing editor. */
export default function AvailabilityPage() {
	return (
		<CreatorAccess>
			<AvailabilityScreen />
		</CreatorAccess>
	);
}
