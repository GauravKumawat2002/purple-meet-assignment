"use client";

import Link from "next/link";
import { useCreatorProfileQuery } from "@/feature/auth/queries/auth.queries";
import { DashboardShell } from "./dashboardShell";

/** Shows the creator's workspace home and its entry point to bookings. */
export function DashboardHome() {
  const profile = useCreatorProfileQuery();

  return (
    <DashboardShell active="Home">
      <h1 className="text-[30px] leading-tight">{profile.data ? "Welcome, " + profile.data.firstName : "Creator dashboard"}</h1>
      <p className="mt-1 text-sm text-muted">Here’s what’s happening with your page today.</p>
      <Link href="/bookings" className="button mt-5">View bookings</Link>
    </DashboardShell>
  );
}
