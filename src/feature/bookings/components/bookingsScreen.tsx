"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { readStorage } from "@/utils/readStorage.utils";
import { writeStorage } from "@/utils/writeStorage.utils";
import { bookingsKey, brandRequests, fanRequests, upcomingBookings, type BookingRequest, type CallStage, type UpcomingBooking } from "../data/bookings.data";
import { BookingLinkPill } from "./bookingLinkPill";
import { BookingRequestCard } from "./bookingRequestCard";
import { BookingStats } from "./bookingStats";
import { DashboardShell } from "./dashboardShell";
import { DeclineRequestForm } from "./declineRequestForm";
import { NextCallCard } from "./nextCallCard";
import { PersonAvatar } from "./personAvatar";
import { RequestDetails } from "./requestDetails";

type Tab = "fans" | "brands";
type Dialog = { kind: "details" | "decline"; request: BookingRequest }
  | { kind: "booking" | "lobby"; booking: UpcomingBooking }
  | { kind: "past" | "cancelAll" | "schedule" | "ai" };
type Decision = { status: "accepted" | "declined"; reason?: string; message?: string; shareLink?: boolean };
type BookingState = { decisions: Record<string, Decision>; canceled: string[]; scheduled: UpcomingBooking[] };

const initialBookings: BookingState = { decisions: {}, canceled: [], scheduled: [] };

/** Implements the booking request list, upcoming calls and related review states. */
export function BookingsScreen({ initialTab, stage, initialLobby }: { initialTab: Tab; stage: CallStage; initialLobby: boolean }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [state, setState] = useState(initialBookings);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [menu, setMenu] = useState("");
  const [toast, setToast] = useState<{ text: string; undo?: string } | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const task = window.setTimeout(() => {
      const stored = readStorage(bookingsKey, initialBookings);
      setState(stored);
      if (initialLobby && stage !== "upcoming" && !stored.canceled.includes(upcomingBookings[0].id)) {
        setJoined(false);
        setDialog({ kind: "lobby", booking: upcomingBookings[0] });
      }
    }, 0);
    return () => window.clearTimeout(task);
  }, [initialLobby, stage]);
  useEffect(() => {
    const task = window.setTimeout(() => setTab(initialTab), 0);
    return () => window.clearTimeout(task);
  }, [initialTab]);

  const pending = (tab === "brands" ? brandRequests : fanRequests).filter((request) => !state.decisions[request.id]);
  const accepted = [...fanRequests, ...brandRequests].filter((request) => state.decisions[request.id]?.status === "accepted");
  const upcoming = [...upcomingBookings, ...accepted.map(({ id, name, time, call, amount, photo }) => ({
    id, name, day: time.slice(0, 3), date: time.match(/Oct (\d+)/)?.[1] ?? "", time: [time.split(" · ")[1], call, amount].filter(Boolean).join(" · "), photo,
  })), ...state.scheduled].filter((item) => !state.canceled.includes(item.id));
  const showsRequestControls = tab === "brands" || dialog?.kind === "details" || dialog?.kind === "decline";
  const showsStats = dialog?.kind !== "details" && dialog?.kind !== "decline";
  const next = upcoming.find((item) => item.id === "kabir");

  /** Applies a booking decision and persists the new browser-only demo state. */
  function update(nextState: BookingState) {
    setState(nextState);
    writeStorage(bookingsKey, nextState);
  }

  /** Resolves the selected request and exposes a reversible decline notice. */
  function decide(request: BookingRequest, decision: Decision) {
    update({ ...state, decisions: { ...state.decisions, [request.id]: decision } });
    setDialog(null);
    const name = request.name.split(" ")[0];
    setToast(decision.status === "accepted" ? { text: "Request accepted · " + name + " added to Upcoming" } : {
      text: request.amount === "—" ? "Request declined · " + name : "Request declined · " + name + " is refunded " + request.amount,
      undo: request.id,
    });
  }

  /** Returns the declined request to the pending list. */
  function undo(id: string) {
    const decisions = { ...state.decisions };
    delete decisions[id];
    update({ ...state, decisions });
    setToast(null);
  }

  /** Opens a fresh preview lobby for a call inside its join window. */
  function openLobby(booking: UpcomingBooking) {
    setJoined(false);
    setDialog({ kind: "lobby", booking });
  }

  return (
    <DashboardShell>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl leading-tight">Bookings</h1><p className="mt-2 text-sm text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div>
        <div className="flex flex-wrap gap-2">
          <Link href="/bookings/availability" className="button min-h-[42px] sm:min-w-[255px]"><DesignIcon name="calendar" size={18} />Manage availability &amp; Pricing</Link>
          {showsRequestControls && <button className="button button-dark" onClick={() => setDialog({ kind: "schedule" })}><DesignIcon name="handshake" className="brightness-0 invert" />Schedule a brand call</button>}
        </div>
      </header>
      {showsStats && <BookingStats />}
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,2.16fr)_minmax(275px,1fr)]">
        <div className="min-w-0">
          <div className={"mb-5 flex items-center gap-3 " + (showsRequestControls ? "justify-between" : "min-h-6 justify-end")}>
            {showsRequestControls && <div aria-label="Booking types" className="inline-flex rounded-[10px] border border-line bg-wash p-1 text-[13px]">
              {(["brands", "fans"] as const).map((type) => <button key={type} onClick={() => setTab(type)} aria-pressed={tab === type} className={"min-w-[68px] rounded-[8px] px-3 py-1.5 capitalize " + (tab === type ? "bg-ink text-white" : "text-muted")}>{type === "brands" ? "Brands" : "Fans"}</button>)}
            </div>}
            <button onClick={() => setDialog({ kind: "past" })} className="inline-flex items-center gap-2 text-[13px] text-label">Past calls <DesignIcon name="chevron" /></button>
          </div>
          <section aria-labelledby="needs-response" className="grid gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="needs-response" className="eyebrow flex items-center gap-2">Needs your response <span className="rounded-full bg-wash px-2 text-[11px] text-ink">{pending.length}</span></h2>
              <p className="text-xs text-subtle">Unanswered requests expire after 48h, or 2h before the call</p>
            </div>
            {pending.map((request) => <BookingRequestCard key={request.id} request={request} onDetails={() => setDialog({ kind: "details", request })} onDecline={() => setDialog({ kind: "decline", request })} onAccept={() => decide(request, { status: "accepted" })} />)}
            {!pending.length && <p className="panel p-5 text-sm text-muted">You’re all caught up.</p>}
          </section>

          <section aria-labelledby="upcoming" className="mt-6">
            <h2 id="upcoming" className="eyebrow mb-3 flex items-center gap-2">Upcoming <span className="rounded-full bg-wash px-2 text-[11px] text-ink">{upcoming.length}</span></h2>
            <div className="panel divide-y divide-line">
              {upcoming.map((item) => <article key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5">
                <div className={"grid h-[54px] w-[54px] shrink-0 place-content-center rounded-[10px] text-center " + (item.id === "kabir" ? "bg-ink text-white" : "bg-wash")}><span className="text-[10px] tracking-[.08em] uppercase opacity-65">{item.day}</span><span className="text-lg leading-tight">{item.date}</span></div>
                <PersonAvatar name={item.name} photo={item.photo} size={30} />
                <div className="min-w-[125px] grow"><h3 className="text-sm">{item.name}</h3><p className="mt-0.5 text-[13px] text-muted">{item.time}</p></div>
                <div className="ml-auto flex items-center gap-3">
                  {item.id === "kabir" && stage === "upcoming" ? <span className="flex items-center gap-1 text-xs text-muted"><DesignIcon name="clock" size={14} />Starts in 2h 15m</span> : item.id === "kabir" ? <button className="button button-dark min-h-8 py-1 text-xs" onClick={() => openLobby(item)}>{stage === "live" ? "Join now" : "Join"}</button> : <button className="button min-h-8 py-1 text-xs" onClick={() => setDialog({ kind: "booking", booking: item })}>Details</button>}
                  <div className="relative">
                    <button type="button" className="grid size-8 place-items-center rounded-md text-muted hover:bg-wash" aria-label={"More options for " + item.name} aria-expanded={menu === item.id} onClick={() => setMenu(menu === item.id ? "" : item.id)}>⋯</button>
                    {menu === item.id && <div className="panel absolute top-full right-0 z-10 min-w-[195px] p-1.5 shadow-lg">
                      <button className="block w-full rounded p-2 text-left text-sm hover:bg-wash" onClick={() => { setMenu(""); setDialog({ kind: "booking", booking: item }); }}>View details</button>
                      <button className="block w-full rounded p-2 text-left text-sm text-red-600 hover:bg-wash" onClick={() => { setMenu(""); setDialog({ kind: "cancelAll" }); }}>Cancel all upcoming calls</button>
                    </div>}
                  </div>
                </div>
              </article>)}
              {!upcoming.length && <p className="p-5 text-sm text-muted">No upcoming calls.</p>}
            </div>
          </section>
        </div>
        <aside className="grid gap-4">
          {next && <NextCallCard call={next} stage={stage} onJoin={() => openLobby(next)} />}
          <div className="panel flex items-center gap-2 p-4 text-[13px] leading-tight"><DesignIcon name="sparkle" size={20} /><p className="grow">Your AI agent spoke with 2 brands — Zomato and Lenskart</p><button className="inline-flex shrink-0 items-center gap-1.5" onClick={() => setDialog({ kind: "ai" })}>View all <DesignIcon name="chevron" size={12} /></button></div>
          {tab === "brands" && <BookingLinkPill />}
        </aside>
      </div>

      {dialog?.kind === "details" && <RequestDetails request={dialog.request} onClose={() => setDialog(null)} onDecline={() => setDialog({ kind: "decline", request: dialog.request })} onAccept={() => decide(dialog.request, { status: "accepted" })} />}
      {dialog?.kind === "decline" && <DeclineRequestForm request={dialog.request} onClose={() => setDialog(null)} onDecline={(reason, message, shareLink) => decide(dialog.request, { status: "declined", reason, message, shareLink })} />}
      {dialog && dialog.kind !== "details" && dialog.kind !== "decline" && (
        <SurfaceDialog titleId="booking-dialog-title" onClose={() => setDialog(null)}>
          <div className="grid gap-4 p-6 sm:p-7">
            {dialog.kind === "past" && <><h2 id="booking-dialog-title" className="text-xl">Past calls</h2><p className="text-sm text-muted">No past calls in this preview.</p></>}
            {dialog.kind === "ai" && <><h2 id="booking-dialog-title" className="text-xl">AI agent activity</h2><p className="text-sm text-muted">Recent brand conversations</p><ul className="list-disc pl-5 text-sm"><li>Zomato</li><li>Lenskart</li></ul></>}
            {dialog.kind === "cancelAll" && <><h2 id="booking-dialog-title" className="text-xl">Cancel all upcoming calls?</h2><p className="text-sm text-muted">This removes all {upcoming.length} upcoming calls from this preview.</p><button className="button button-danger justify-self-end" onClick={() => { update({ ...state, canceled: [...new Set([...state.canceled, ...upcoming.map(({ id }) => id)])] }); setDialog(null); setToast({ text: "Upcoming calls canceled" }); }}>Cancel all calls</button></>}
            {dialog.kind === "booking" && <><h2 id="booking-dialog-title" className="text-xl">{dialog.booking.name}</h2><p className="text-sm text-muted">{dialog.booking.day} {dialog.booking.date} · {dialog.booking.time}</p></>}
            {dialog.kind === "lobby" && <><h2 id="booking-dialog-title" className="text-xl">{joined ? "Call preview" : "Call lobby"}</h2><p className="text-sm text-muted">{dialog.booking.name} · {dialog.booking.time}</p>{!joined && <><label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="accent-ink" /> Microphone</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="accent-ink" /> Camera</label><button className="button button-dark justify-self-end" onClick={() => setJoined(true)}>Join now</button></>}</>}
            {dialog.kind === "schedule" && <><h2 id="booking-dialog-title" className="text-xl">Schedule a brand call</h2>
              <form className="grid gap-3" onSubmit={(event) => {
                event.preventDefault();
                const input = new FormData(event.currentTarget);
                const date = new Date(String(input.get("date")));
                const booking = { id: crypto.randomUUID(), name: String(input.get("brand")).trim(), day: date.toLocaleDateString("en", { weekday: "short" }), date: String(date.getDate()), time: date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }) + " · Video · 30 min" };
                update({ ...state, scheduled: [...state.scheduled, booking] }); setDialog(null); setToast({ text: "Brand call scheduled" });
              }}><label className="grid gap-1 text-sm">Brand<input required className="field" name="brand" /></label><label className="grid gap-1 text-sm">Date and time<input required className="field" name="date" type="datetime-local" /></label><button className="button button-dark justify-self-end">Schedule</button></form>
            </>}
            <button type="button" className="button justify-self-end" onClick={() => setDialog(null)}>{dialog.kind === "cancelAll" ? "Keep calls" : "Close"}</button>
          </div>
        </SurfaceDialog>
      )}

      {toast && <div role="status" className="fixed right-4 bottom-4 left-4 z-20 flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-xl sm:right-8 sm:left-auto">
        {toast.text}{toast.undo && <button type="button" className="font-semibold underline" onClick={() => toast.undo && undo(toast.undo)}>Undo</button>}<button aria-label="Dismiss notification" className="text-xl" onClick={() => setToast(null)}>×</button>
      </div>}
    </DashboardShell>
  );
}
