"use client";

import Link from "next/link";
import { useState } from "react";
import { useCreatorProfileQuery } from "@/feature/auth/queries/auth.queries";
import { useBookingClock } from "../hooks/useBookingClock.hook";
import { useBookingsQuery } from "../queries/bookings.queries";
import { bookingWindow } from "../utils/bookingWindow.utils";
import { upcomingBookingView } from "../utils/upcomingBookingView.utils";
import { DashboardShell } from "./dashboardShell";

/** Shows the creator's next confirmed call when its lobby is available. */
export function DashboardHome() {
  const profile = useCreatorProfileQuery();
  const bookings = useBookingsQuery();
  const now = useBookingClock();
  const [muted, setMuted] = useState<{ id: string; until: number } | null>(null);
  const next = bookings.data?.filter((item) => bookingWindow(item, now) !== "closed")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const stage = next && bookingWindow(next, now);
  const display = next && upcomingBookingView(next);
  const visible = next && display && (stage === "soon" || stage === "live") && !(muted?.id === next.id && muted.until > now);

  return (
    <DashboardShell active="Home">
      <h1 className="text-[30px] leading-tight">{profile.data ? "Welcome, " + profile.data.firstName : "Creator dashboard"}</h1>
      <p className="mt-1 text-sm text-muted">Here’s what’s happening with your page today.</p>
      <Link href="/bookings" className="button mt-5">View bookings</Link>
      {visible && <section aria-label="Upcoming call notification" className="panel fixed right-4 bottom-5 left-4 z-10 max-w-[470px] p-5 shadow-xl sm:right-8 sm:left-auto">
        <div className="flex gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-wash">{next.name.charAt(0)}</span>
          <div className="grow">
            <p className="eyebrow">{stage === "live" ? "Live now" : "Starts in " + Math.ceil((Date.parse(next.startsAt) - now) / 60_000) + " min"}</p>
            <h2 className="mt-1 font-semibold">{stage === "live" ? "Your call with " + next.name + " has started" : "Your call with " + next.name + " is coming up"}</h2>
            <p className="mt-1 text-sm text-muted">{next.name} · {display.time}</p>
          </div>
          <button type="button" className="self-start text-xl text-muted" aria-label="Dismiss notification" onClick={() => setMuted({ id: next.id, until: Number.POSITIVE_INFINITY })}>×</button>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          {stage === "soon" && <button type="button" className="button" onClick={() => setMuted({ id: next.id, until: now + 5 * 60_000 })}>Remind me in 5 min</button>}
          {stage === "live" && <button type="button" className="button" onClick={() => setMuted({ id: next.id, until: Number.POSITIVE_INFINITY })}>Dismiss</button>}
          <Link className="button button-dark" href={"/bookings?lobby=" + encodeURIComponent(next.id)}>{stage === "live" ? "Join now" : "Open lobby"}</Link>
        </div>
      </section>}
    </DashboardShell>
  );
}
