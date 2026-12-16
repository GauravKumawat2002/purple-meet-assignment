"use client";

import { useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { defaultHours, week, type Day, type TimeSlot, type WeekHours } from "../data/availability.data";
import { formatTimeSlot } from "../utils/formatTimeSlot.utils";

type Props = { hours: WeekHours; onChange: (hours: WeekHours) => void };
const fallbackSlot = { start: "10:00", end: "13:00" };

/** Edits individual availability slots and copies a day's hours to other days. */
export function WeeklyHours({ hours, onChange }: Props) {
  const [editing, setEditing] = useState<{ day: Day; index: number } | null>(null);
  const [copyDay, setCopyDay] = useState<Day | null>(null);
  const [targets, setTargets] = useState<Day[]>([]);

  /** Replaces one day's complete schedule. */
  function updateDay(day: Day, slots: TimeSlot[]) {
    onChange({ ...hours, [day]: slots });
  }

  /** Appends a new slot and opens it for inline editing. */
  function addSlot(day: Day) {
    const slots = hours[day];
    const latest = slots.reduce((end, slot) => slot.end > end ? slot.end : end, "09:00");
    const [hour, minute] = latest.split(":").map(Number);
    const minutes = hour * 60 + minute;
    const start = Math.min(minutes + 30, 22 * 60);
    const end = Math.min(start + 120, 23 * 60 + 59);
    /** Converts a time of day in minutes into HH:MM. */
    const time = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    updateDay(day, [...slots, { start: time(start), end: time(end) }]);
    setEditing({ day, index: slots.length });
  }

  const matchingDays = copyDay ? week.filter((day) => day !== copyDay && JSON.stringify(hours[day]) === JSON.stringify(hours[copyDay])) : [];

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="weekly-hours">
      <h2 id="weekly-hours" className="text-base">Weekly hours</h2>
      <p className="mt-1 text-[13px] text-muted">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
      <div className="mt-4 divide-y divide-line">
        {week.map((day) => <div className="relative grid min-h-[58px] grid-cols-[minmax(88px,1fr)_auto] items-center gap-2 py-2 sm:grid-cols-[142px_minmax(0,1fr)_auto]" key={day}>
          <label className={"flex cursor-pointer items-center gap-3 text-sm " + (!hours[day].length ? "text-subtle" : "")}>
            <input type="checkbox" className="size-5 shrink-0 accent-ink" checked={Boolean(hours[day].length)} onChange={() => { setEditing(null); updateDay(day, hours[day].length ? [] : defaultHours[day].length ? defaultHours[day] : [fallbackSlot]); }} />
            {day}
          </label>
          <div className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            {hours[day].map((slot, index) => editing?.day === day && editing.index === index ? (
              <div key={index} className="flex flex-wrap items-center gap-1">
                <input type="time" aria-label={day + " start time"} className="rounded-md border border-line px-1.5 py-1 text-[13px]" value={slot.start} onChange={(event) => updateDay(day, hours[day].map((item, position) => position === index ? { ...item, start: event.target.value } : item))} />
                <span>–</span>
                <input type="time" aria-label={day + " end time"} className="rounded-md border border-line px-1.5 py-1 text-[13px]" value={slot.end} onChange={(event) => updateDay(day, hours[day].map((item, position) => position === index ? { ...item, end: event.target.value } : item))} />
                <button type="button" aria-label={"Remove " + day + " time slot"} className="grid size-7 place-items-center rounded border border-line" onClick={() => { updateDay(day, hours[day].filter((_, position) => position !== index)); setEditing(null); }}>×</button>
                <button type="button" className="text-xs underline" onClick={() => setEditing(null)}>Done</button>
              </div>
            ) : <button key={index} className="rounded-md border border-[#d9d5ce] px-2.5 py-1.5 text-[13px] hover:bg-wash" onClick={() => setEditing({ day, index })}>{formatTimeSlot(slot)}</button>)}
            {hours[day].length ? <button type="button" aria-label={"Add hours for " + day} className="grid size-7 place-items-center rounded-[7px] border border-line hover:bg-wash" onClick={() => addSlot(day)}>+</button> : <p className="text-[13px] text-subtle">Unavailable</p>}
          </div>
          <button type="button" disabled={!hours[day].length} className="col-start-2 row-start-1 justify-self-end px-1 text-xs text-subtle hover:text-ink disabled:opacity-60 sm:col-start-3" aria-expanded={copyDay === day} aria-label={"Copy " + day + " hours"} onClick={() => { setCopyDay(copyDay === day ? null : day); setTargets([]); }}>Copy</button>
          {copyDay === day && <div className="panel absolute top-full right-0 z-10 grid w-[min(320px,100%)] gap-3 p-4 shadow-lg">
            <div><h3 className="text-sm font-semibold">Copy {day}’s hours to</h3><p className="mt-1 text-xs text-muted">{hours[day].map(formatTimeSlot).join(", ")}</p></div>
            {matchingDays.length > 0 && <p className="rounded bg-wash p-2 text-xs text-muted">{matchingDays.map((item) => item.slice(0, 3)).join(", ")} already have these hours.</p>}
            <div className="grid gap-2">{week.filter((item) => item !== day).map((item) => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={matchingDays.includes(item)} checked={targets.includes(item)} className="size-4 accent-ink" onChange={(event) => setTargets(event.target.checked ? [...targets, item] : targets.filter((target) => target !== item))} />{item}{matchingDays.includes(item) ? <span className="ml-auto text-xs text-subtle">Same hours</span> : hours[item].length === 0 && <span className="ml-auto text-xs text-subtle">Turns it on</span>}</label>)}</div>
            <p className="text-xs text-muted">Replaces the hours on the days you pick.</p>
            <div className="flex justify-end gap-2"><button className="button" onClick={() => setCopyDay(null)}>Cancel</button><button className="button button-dark" disabled={!targets.length} onClick={() => { onChange({ ...hours, ...Object.fromEntries(targets.map((item) => [item, hours[day].map((slot) => ({ ...slot }))])) }); setCopyDay(null); }}>{targets.length === 1 ? "Copy to " + targets[0] : "Copy to " + targets.length + " days"}</button></div>
          </div>}
        </div>)}
      </div>
      <p className="mt-5 flex items-start gap-2 rounded-[10px] bg-wash p-3.5 text-xs leading-relaxed text-label"><DesignIcon name="shield" size={18} />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
    </section>
  );
}
