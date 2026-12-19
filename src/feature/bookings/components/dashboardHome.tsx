"use client";

import Link from "next/link";
import { useCreatorProfileQuery } from "@/feature/auth/queries/auth.queries";
import { useBookingClock } from "../hooks/useBookingClock.hook";
import { useBookingsQuery } from "../queries/bookings.queries";
import { DashboardPanelsSkeleton } from "./skeletons/dashboardHome.skeleton";
import { DashboardShell } from "./dashboardShell";

/** Shows the creator's workspace home and its entry point to bookings. */
export function DashboardHome() {
  const profile = useCreatorProfileQuery();

  const bookings = useBookingsQuery();
  const now = useBookingClock();
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const ordered = [...(bookings.data ?? [])].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const requests = ordered.filter((item) => item.status === "pending" && item.expiresAt && Date.parse(item.expiresAt) > now);
  const confirmed = ordered.filter((item) => item.status === "accepted");
  const upcoming = confirmed.filter((item) => Date.parse(item.endsAt) > now);
  const counts = [
    ["Pending requests", requests.length],
    ["Upcoming calls", upcoming.length],
    ["Video calls", confirmed.filter((item) => item.mode === "video").length],
    ["Voice calls", confirmed.filter((item) => item.mode === "voice").length],
  ] as const;
  const panels = [
    ["Needs your response", requests, "No requests waiting for review.", "View bookings", "/bookings"],
    ["Upcoming calls", upcoming, "No upcoming calls.", "Manage availability", "/bookings/availability"],
  ] as const;
  const clock = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  return (
    <DashboardShell active="Home">
      <h1 className="text-[24px] leading-[31px] font-semibold [overflow-wrap:anywhere]">
        {profile.data ? greeting + ", " + profile.data.firstName : "Creator dashboard"}
      </h1>
      <p className="mt-6 text-sm leading-[18px] text-muted">Here’s what’s happening with your page today.</p>
      {bookings.isPending ? <DashboardPanelsSkeleton /> : bookings.isError ? (
        <p role="alert" className="mt-6 text-sm text-muted">
          Couldn’t load bookings.{" "}
          <button type="button" className="underline" onClick={() => void bookings.refetch()}>Retry</button>
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {counts.map(([label, count]) => (
              <section key={label} className="panel min-h-[110px] p-5">
                <h2 className="text-sm text-muted">{label}</h2>
                <p className="mt-2 text-2xl font-semibold">{count.toLocaleString("en-IN")}</p>
              </section>
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {panels.map(([title, calls, empty, action, href]) => (
              <section key={title} className="panel flex min-w-0 flex-col gap-4 p-5 md:min-h-[380px]">
                <h2 className="text-base font-medium">{title}</h2>
                {calls.length ? (
                  <ul className="divide-y divide-line text-sm">
                    {calls.slice(0, 4).map((call) => (
                      <li key={call.id}>
                        <Link href={call.category === "brand" ? "/bookings?tab=brands" : "/bookings"}
                          className="flex flex-wrap items-center justify-between gap-2 py-3 hover:underline">
                          <span className="truncate">{call.name}</span>
                          <time className="text-xs text-muted" dateTime={call.startsAt}>{clock.format(new Date(call.startsAt))}</time>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-muted">{empty}</p>}
                <Link href={href} className="mt-auto self-start text-sm underline underline-offset-4">{action}</Link>
              </section>
            ))}
          </div>
        </>
      )}
    </DashboardShell>
  );
}
