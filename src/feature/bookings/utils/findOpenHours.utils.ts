import { maxDailySlots, type TimeSlot } from "../data/availability.data";

/** Returns an available range for the next inline edit, or null when no range can be added. */
export function findOpenHours(slots: TimeSlot[]): TimeSlot | null {
  if (slots.length >= maxDailySlots || slots.some(({ start, end }) => !start || !end || end <= start)) return null;

  /** Converts a stored HH:MM time to minutes since midnight. */
  function minutes(time: string) {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  }

  /** Formats minutes since midnight as HH:MM. */
  function time(value: number) {
    return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
  }

  /** Leaves a half-hour break when the opening has enough room. */
  function fit(start: number, end: number) {
    const afterBreak = end - start >= 60 ? start + 30 : start;
    return { start: time(afterBreak), end: time(Math.min(afterBreak + 120, end)) };
  }

  const dayEnd = 23 * 60 + 59;
  const latest = slots.reduce((end, slot) => Math.max(end, minutes(slot.end)), 9 * 60);
  if (latest < dayEnd) return fit(latest, dayEnd);

  let previousEnd = 0;
  for (const slot of [...slots].sort((first, second) => first.start.localeCompare(second.start))) {
    const nextStart = minutes(slot.start);
    if (previousEnd < nextStart) return fit(previousEnd, nextStart);
    previousEnd = Math.max(previousEnd, minutes(slot.end));
  }
  return null;
}
