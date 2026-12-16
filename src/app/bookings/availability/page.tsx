import type { Metadata } from "next";
import { AvailabilityScreen } from "@/feature/bookings/components/availabilityScreen";

export const metadata: Metadata = { title: "Availability and pricing" };

/** Opens the booking availability and pricing editor. */
export default function AvailabilityPage() {
  return <AvailabilityScreen />;
}
