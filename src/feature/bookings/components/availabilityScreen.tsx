"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { readStorage } from "@/utils/readStorage.utils";
import { writeStorage } from "@/utils/writeStorage.utils";
import { availabilityKey, defaultRules, initialAvailability, ruleOptions, type SettingsTab } from "../data/availability.data";
import { parseDateKey } from "../utils/parseDateKey.utils";
import { validateHours } from "../utils/validateHours.utils";
import { BookingLinkPill } from "./bookingLinkPill";
import { DashboardShell } from "./dashboardShell";
import { UnavailableDateForm } from "./unavailableDateForm";
import { WeeklyHours } from "./weeklyHours";

type Destination = "back" | SettingsTab;

/** Manages weekly hours, blackout dates, booking rules and sample call pricing. */
export function AvailabilityScreen() {
  const router = useRouter();
  const [draft, setDraft] = useState(initialAvailability);
  const [saved, setSaved] = useState(initialAvailability);
  const [tab, setTab] = useState<SettingsTab>("availability");
  const [unsaved, setUnsaved] = useState<Destination | null>(null);
  const [dateForm, setDateForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const saveTimer = useRef<number | undefined>(undefined);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    const task = window.setTimeout(() => {
      const settings = readStorage(availabilityKey, initialAvailability);
      setDraft(settings);
      setSaved(settings);
    }, 0);
    return () => { window.clearTimeout(task); window.clearTimeout(saveTimer.current); };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    /** Enables the native confirmation when a dirty settings page is reloaded or closed. */
    function warnBeforeLeave(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [dirty]);

  /** Leaves the current tab or returns to bookings. */
  function go(destination: Destination) {
    setUnsaved(null);
    if (destination === "back") router.push("/bookings");
    else setTab(destination);
  }

  /** Opens a confirmation if the current draft would otherwise be lost. */
  function requestNavigation(destination: Destination) {
    if (destination === tab || saving) return;
    if (dirty) setUnsaved(destination);
    else go(destination);
  }

  /** Checks the draft, persists it and optionally continues to the requested destination. */
  function save(destination?: Destination) {
    if (saving) return;
    const invalidHours = validateHours(draft.hours);
    const invalidPrice = Object.values(draft.pricing).some((price) => !Number.isInteger(price) || price < 0);
    if (invalidHours || invalidPrice) {
      setError(invalidHours || "Enter a valid, non-negative price for each call type.");
      if (invalidHours) setTab("availability");
      if (invalidPrice) setTab("pricing");
      setUnsaved(null);
      return;
    }
    setError("");
    setToast("");
    setSaving(true);
    saveTimer.current = window.setTimeout(() => {
      if (!writeStorage(availabilityKey, draft)) {
        setSaving(false);
        setUnsaved(null);
        setError("Your browser couldn’t save the changes. Try again.");
        return;
      }
      setSaved(draft);
      setSaving(false);
      setToast(tab === "pricing" ? "Pricing saved" : "Availability saved · Your booked calls stay as they are");
      if (destination) go(destination);
    }, 550);
  }

  return (
    <DashboardShell>
      <button className="mb-[22px] inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-ink" onClick={() => requestNavigation("back")}><DesignIcon name="back" size={17} />Bookings</button>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl leading-tight">{tab === "pricing" ? "Pricing" : "Availability"}</h1><p className="mt-2 text-sm text-muted">Set when people can book you, and what your calls cost.</p></div>
        <div className="flex flex-wrap gap-3">
          <label className="button min-h-[40px] gap-1.5 px-2.5"><DesignIcon name="globe" size={16} /><span className="sr-only">Timezone</span><select disabled={saving} className="bg-transparent text-[13px]" value={draft.timezone} onChange={(event) => setDraft({ ...draft, timezone: event.target.value })}><option>Asia/Kolkata (IST)</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label>
          <button className="button button-dark min-h-[40px] min-w-[146px]" disabled={!dirty || saving} onClick={() => save()}>{saving ? "Saving…" : tab === "pricing" ? "Save pricing" : "Save availability"}</button>
        </div>
      </header>
      <div aria-label="Booking settings" className="mt-5 inline-flex h-[46px] w-[253px] gap-1 rounded-[10px] border border-line bg-paper p-1 text-[13px]">
        {(["availability", "pricing"] as const).map((item) => <button key={item} aria-pressed={item === tab} disabled={saving} className={"grow rounded-[8px] px-4 py-1.5 capitalize " + (item === tab ? "bg-ink text-white" : "text-muted")} onClick={() => requestNavigation(item)}>{item === "pricing" ? "Pricing" : "Availability"}</button>)}
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {tab === "availability" ? (
        <div className="mt-5 grid items-start gap-6 pb-10 xl:grid-cols-[minmax(0,2fr)_minmax(275px,1fr)]">
          <fieldset disabled={saving} className="min-w-0"><WeeklyHours hours={draft.hours} onChange={(hours) => { setError(""); setDraft({ ...draft, hours }); }} /></fieldset>
          <fieldset disabled={saving} className="grid min-w-0 gap-4">
            <section className="panel p-5">
              <h2 className="text-base">Unavailable days</h2>
              <p className="mt-2 text-xs leading-snug text-muted">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              <ul className="my-3 grid gap-2">{draft.dates.map(({ id, start, end, note }) => {
                const first = parseDateKey(start);
                const last = parseDateKey(end);
                const month = first.toLocaleDateString("en", { month: "short" });
                const dates = first.getMonth() === last.getMonth() ? first.getDate() + (start === end ? "" : "–" + last.getDate()) : first.getDate() + "–" + last.toLocaleDateString("en", { month: "short", day: "numeric" });
                return <li key={id} className="flex items-center gap-3 rounded-[10px] bg-wash p-2.5">
                  <div className="grid shrink-0 justify-items-center"><span className="text-[10px] uppercase text-subtle">{month}</span><span className="text-sm">{dates}</span></div>
                  <p className="min-w-0 grow text-sm break-words">{note || "Unavailable"}<span className="block text-xs text-muted">Unavailable all day</span></p>
                  <button type="button" aria-label={"Remove " + (note || month + " " + dates)} className="text-subtle" onClick={() => setDraft({ ...draft, dates: draft.dates.filter((range) => range.id !== id) })}>×</button>
                </li>;
              })}</ul>
              <button className="button min-h-[35px] w-full py-1.5 text-[13px]" onClick={() => setDateForm(true)}>Add unavailable days</button>
            </section>
            <section className="panel p-5">
              <h2 className="text-base">Booking rules</h2>
              <p className="mt-2 text-xs text-muted">Recommended settings — most creators keep these.</p>
              <div className="mt-3 grid gap-3">
                {ruleOptions.map(({ key, label, options }) => <label key={key} className="flex items-center justify-between gap-2 text-[13px]"><span>{label}</span><select className="min-w-0 rounded-md bg-wash px-2 py-1.5 text-[13px]" value={draft.rules[key]} onChange={(event) => setDraft({ ...draft, rules: { ...draft.rules, [key]: event.target.value } })}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>)}
              </div>
              <button className="mt-4 text-xs text-label hover:underline" onClick={() => setDraft({ ...draft, rules: defaultRules })}>Reset to recommended</button>
            </section>
            <section className="panel p-5">
              <h2 className="text-base">Barter collaborations</h2>
              <p className="mt-2 text-xs text-muted">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className="mt-3 text-[13px]">● &nbsp;Available to you — under 10,000 Instagram followers</p>
              <p className="mt-2 text-xs text-muted">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </fieldset>
        </div>
      ) : (
        <section className="panel mt-5 max-w-[720px] p-6">
          <h2 className="text-lg">Call prices</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Set the price fans pay to book a call.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            {([["video", "Video call · 30 min"], ["voice", "Voice call · 15 min"]] as const).map(([key, label]) => <label key={key} className="grid gap-2 text-sm">{label}<span className="flex items-center gap-2"><span>₹</span><input className="field" disabled={saving} type="number" step="1" min="0" value={draft.pricing[key]} onChange={(event) => setDraft({ ...draft, pricing: { ...draft.pricing, [key]: Number(event.target.value) } })} /></span></label>)}
          </div>
        </section>
      )}
      <BookingLinkPill compact />
      {dateForm && <UnavailableDateForm ranges={draft.dates} onClose={() => setDateForm(false)} onAdd={(range) => { setDraft({ ...draft, dates: [...draft.dates, range] }); setDateForm(false); }} />}
      {unsaved && <SurfaceDialog titleId="unsaved-title" onClose={() => { if (!saving) setUnsaved(null); }}>
        <div className="grid gap-4 p-6 sm:p-7">
          <h2 id="unsaved-title" className="text-xl">Save changes to {tab}?</h2>
          <p className="text-sm text-muted">{unsaved === "back" ? "If you leave now, these changes won’t be saved." : "Save your changes before you switch to " + (unsaved === "pricing" ? "Pricing" : "Availability") + ", or they’ll be lost."}</p>
          <div className="flex flex-wrap justify-end gap-2"><button className="button" disabled={saving} onClick={() => { setDraft(saved); setError(""); go(unsaved); }}>Discard</button><button className="button" disabled={saving} onClick={() => setUnsaved(null)}>{unsaved === "back" ? "Keep editing" : "Stay on " + (tab === "availability" ? "Availability" : "Pricing")}</button><button className="button button-dark" disabled={saving} onClick={() => save(unsaved)}>{saving ? "Saving…" : unsaved === "back" ? "Save and leave" : "Save " + tab}</button></div>
        </div>
      </SurfaceDialog>}
      {toast && <div role="status" className="panel fixed right-4 bottom-20 left-4 z-20 flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 px-4 py-3 text-sm bg-[#228858] text-white shadow-lg sm:right-auto sm:left-1/2 sm:-translate-x-1/2">{toast}<button className="text-xl" aria-label="Dismiss notification" onClick={() => setToast("")}>×</button></div>}
    </DashboardShell>
  );
}
