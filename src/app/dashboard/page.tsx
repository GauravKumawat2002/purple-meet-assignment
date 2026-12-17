import type { Metadata } from "next";
import { CreatorAccess } from "@/feature/auth/components/creatorAccess";
import { DashboardHome } from "@/feature/bookings/components/dashboardHome";

export const metadata: Metadata = { title: "Dashboard" };

/** Opens the dashboard for the authenticated creator. */
export default function DashboardPage() {
  return <CreatorAccess><DashboardHome /></CreatorAccess>;
}
