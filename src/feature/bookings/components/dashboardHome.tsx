"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "./dashboardShell";

type Stage = "soon" | "live";

/** Renders the dashboard home and the specified call notification preview. */
export function DashboardHome({ stage }: { stage?: Stage }) {
  const [visible, setVisible] = useState(true);
  const [remind, setRemind] = useState(false);

  useEffect(() => {
    if (!remind) return;
    const timer = window.setTimeout(() => { setRemind(false); setVisible(true); }, 5 * 60_000);
    return () => window.clearTimeout(timer);
  }, [remind]);

  return (
    <DashboardShell active="Home">
      <h1 className="text-[30px] leading-tight">Good afternoon, Aanya</h1>
      <p className="mt-1 text-sm text-muted">Here’s what’s happening with your page today.</p>
      {stage && visible && <section aria-label="Upcoming call notification" className="panel fixed right-4 bottom-5 left-4 z-10 max-w-[470px] p-5 shadow-xl sm:right-8 sm:left-auto">
        <div className="flex gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-wash">K</span><div className="grow"><p className="eyebrow">{stage === "live" ? "Live now" : "Starts in 10 min"}</p><h2 className="mt-1 font-semibold">{stage === "live" ? "Kabir is waiting — your call has started" : "Your call with Kabir is coming up"}</h2><p className="mt-1 text-sm text-muted">Kabir Singh · Video · 30 min</p></div><button className="self-start text-xl text-muted" aria-label="Dismiss notification" onClick={() => setVisible(false)}>×</button></div>
        <div className="mt-4 flex justify-end gap-2"><button className="button" onClick={() => { setVisible(false); if (stage === "soon") setRemind(true); }}>{stage === "live" ? "Dismiss" : "Remind me in 5 min"}</button><Link className="button button-dark" href={"/bookings?stage=" + stage + "&lobby=1"}>{stage === "live" ? "Join now" : "Open lobby"}</Link></div>
      </section>}
    </DashboardShell>
  );
}
