"use client";

import { useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { defaultHours, week, type Day, type TimeSlot, type WeekHours } from "../data/availability.data";
import { findOpenHours } from "../utils/findOpenHours.utils";
import { formatTimeSlot } from "../utils/formatTimeSlot.utils";
import { TimePicker } from "./timePicker";

type Props = { hours: WeekHours; onChange: (hours: WeekHours) => void };
const fallbackSlot = { start: "10:00", end: "13:00" };

/** Edits individual availability slots and copies a day's hours to other days. */
export function WeeklyHours({ hours, onChange }: Props) {
  const [editing, setEditing] = useState<{ day: Day; index: number } | null>(null);
  const [copyDay, setCopyDay] = useState<Day | null>(null);
  const [targets, setTargets] = useState<Day[]>([]);
  const nextHours = new Map(week.map((day) => [day, findOpenHours(hours[day])]));

  /** Replaces one day's complete schedule. */
  function updateDay(day: Day, slots: TimeSlot[]) {
    onChange({ ...hours, [day]: slots });
  }

  /** Appends a new slot and opens it for inline editing. */
  function addSlot(day: Day) {
    const slot = nextHours.get(day);
    if (!slot) return;
    setCopyDay(null);
    const slots = [...hours[day], slot].sort((first, second) => first.start.localeCompare(second.start));
    updateDay(day, slots);
    setEditing({ day, index: slots.indexOf(slot) });
  }

  const matchingDays = copyDay ? week.filter((day) => day !== copyDay && JSON.stringify(hours[day]) === JSON.stringify(hours[copyDay])) : [];

  const matchingNames = new Intl.ListFormat("en-GB").format(matchingDays.map((day) => day.slice(0, 3)));

  return (
    <section className="panel min-w-0 p-4 sm:p-6" aria-labelledby="weekly-hours">
      <h2 id="weekly-hours" className="text-base leading-[21px] font-semibold">Weekly hours</h2>
      <p className="mt-1 text-[13px] leading-[18px] text-muted">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
      <div className="mt-[18px] divide-y divide-line">
        {week.map((day) => <div className={`relative grid grid-cols-[minmax(88px,1fr)_auto] items-center gap-2 py-3 sm:grid-cols-[144px_minmax(0,1fr)_auto] ${hours[day].length ? "min-h-[57px]" : "min-h-11"}`} key={day}>
          <label className={"flex cursor-pointer items-center gap-4 text-sm font-semibold " + (!hours[day].length ? "text-subtle" : "")}>
            <input type="checkbox" className="size-5 shrink-0 rounded-[5px] accent-ink" checked={Boolean(hours[day].length)} onChange={() => { setEditing(null); updateDay(day, hours[day].length ? [] : defaultHours[day].length ? defaultHours[day] : [fallbackSlot]); }} />
            {day}
          </label>
          <div className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            {hours[day].map((slot, index) => editing?.day === day && editing.index === index ? (
              <div key={index} className="grid w-[284px] max-w-full grid-cols-[minmax(0,1fr)_8px_minmax(0,1fr)_28px_28px] items-center gap-1 rounded-[10px] bg-[#f3f2f0] px-1 py-1 text-xs sm:gap-1.5 sm:px-1.5">
                <TimePicker day={day} slots={hours[day]} index={index} edge="start" onChange={(start) => updateDay(day, hours[day].map((item, position) => position === index ? { ...item, start } : item))} />
                <span>–</span>
                <TimePicker day={day} slots={hours[day]} index={index} edge="end" onChange={(end) => updateDay(day, hours[day].map((item, position) => position === index ? { ...item, end } : item))} />
                <button type="button" aria-label="Done" className="grid size-7 place-items-center rounded-[7px] bg-ink text-base text-white" onClick={() => setEditing(null)}>✓</button>
                <button type="button" aria-label={"Remove " + day + " time slot"} className="grid size-7 place-items-center rounded border border-line" onClick={() => { updateDay(day, hours[day].filter((_, position) => position !== index)); setEditing(null); }}>×</button>
              </div>
            ) : <button key={index} type="button" className="rounded-lg border border-[#d8d5cf] px-3 py-[7px] text-[13px] leading-[17px] font-medium whitespace-nowrap hover:bg-wash" onClick={() => { setCopyDay(null); setEditing({ day, index }); }}>{formatTimeSlot(slot)}</button>)}
            {!hours[day].length ? <p className="text-[13px] leading-[17px] text-subtle">Unavailable</p> : editing?.day !== day && <button type="button" aria-label={"Add hours for " + day} disabled={!nextHours.get(day)} className="grid size-7 place-items-center rounded-[7px] border border-line hover:bg-wash disabled:opacity-50" onClick={() => addSlot(day)}>+</button>}
          </div>
          <button type="button" disabled={!hours[day].length} className="col-start-2 row-start-1 justify-self-end text-xs font-medium text-[#8a8a96] hover:text-ink disabled:opacity-60 sm:col-start-3" aria-expanded={copyDay === day} aria-label={"Copy " + day + " hours"} onClick={() => { setEditing(null); setCopyDay(copyDay === day ? null : day); setTargets([]); }}>Copy</button>
          {copyDay === day && <div className="panel absolute top-full right-0 z-20 mt-1 grid w-[min(280px,100%)] gap-2.5 rounded-xl border-[#e6e3de] p-4 shadow-[0_12px_32px_#18171d26] sm:mt-[27px]">
            <div><h3 className="text-sm leading-[18px] font-semibold">Copy {day}’s hours to</h3><p className="mt-2.5 text-xs text-muted">{hours[day].map(formatTimeSlot).join(", ")}</p></div>
            {matchingDays.length > 0 && <p className="rounded-lg bg-[#f3f2f0] px-2.5 py-2 text-xs text-label">{matchingNames} already {matchingDays.length === 1 ? "has" : "have"} these hours — nothing to copy there.</p>}
            <div className="grid gap-2.5">{week.filter((item) => item !== day).map((item) => <label key={item} className="flex min-h-[26px] items-center gap-2.5 text-[13px] font-medium text-label has-disabled:text-[#8a8a96]"><input type="checkbox" disabled={matchingDays.includes(item)} checked={matchingDays.includes(item) || targets.includes(item)} className="size-[18px] accent-ink" onChange={(event) => setTargets(event.target.checked ? [...targets, item] : targets.filter((target) => target !== item))} />{item}{matchingDays.includes(item) ? <span className="ml-auto text-xs text-subtle">Same hours</span> : hours[item].length === 0 && <span className="ml-auto text-xs text-subtle">Turns it on</span>}</label>)}</div>
            <p className="text-[11px] leading-[14px] text-[#8a8a96]">Replaces the hours on the days you pick.</p>
            <div className="flex justify-end gap-2"><button className="button min-h-[35px] text-[13px] font-semibold" onClick={() => setCopyDay(null)}>Cancel</button><button className="button button-dark min-h-[33px] self-center px-3.5 text-[13px] font-semibold" disabled={!targets.length} onClick={() => { onChange({ ...hours, ...Object.fromEntries(targets.map((item) => [item, hours[day].map((slot) => ({ ...slot }))])) }); setCopyDay(null); }}>{targets.length === 1 ? "Copy to " + targets[0] : "Copy to " + targets.length + " days"}</button></div>
          </div>}
        </div>)}
      </div>
      <p className="mt-[18px] flex items-start gap-2.5 rounded-[10px] bg-wash px-3.5 py-3 text-xs leading-[18px] text-label"><DesignIcon name="shield" size={14} />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
    </section>
  );
}
