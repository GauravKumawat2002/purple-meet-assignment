import type { Metadata } from "next";
import { Suspense } from "react";
import { CreatorAccess } from "@/feature/auth/components/creatorAccess";
import { DashboardHome } from "@/feature/bookings/components/dashboardHome";

export const metadata: Metadata = { title: "Dashboard" };

/** Selects an optional booking notice for the dashboard preview. */
async function DashboardRoute({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const { stage } = await searchParams;
  return <CreatorAccess><DashboardHome stage={stage === "live" || stage === "soon" ? stage : undefined} /></CreatorAccess>;
}

/** Opens the dashboard home. */
export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return <Suspense fallback={<p className="p-8">Loading dashboard…</p>}><DashboardRoute searchParams={searchParams} /></Suspense>;
}
