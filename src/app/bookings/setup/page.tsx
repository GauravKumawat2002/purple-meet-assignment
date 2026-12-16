import type { Metadata } from "next";
import { BookingSetupScreen } from "@/feature/bookings/components/bookingSetupScreen";

export const metadata: Metadata = { title: "Set up bookings" };

/** Opens the first-time bookings introduction. */
export default function BookingSetupPage() {
  return <BookingSetupScreen />;
}
