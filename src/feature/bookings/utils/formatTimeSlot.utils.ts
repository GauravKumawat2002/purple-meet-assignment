import type { TimeSlot } from "../data/availability.data";

/** Formats one local, 24-hour time range as the dashboard's compact AM/PM label. */
export function formatTimeSlot({ start, end }: TimeSlot): string {
  /** Splits a stored time into its twelve-hour clock and day period. */
  function twelveHour(time: string): [string, string] {
    const [hours, minutes] = time.split(":");
    const hour = Number(hours);
    return [String(hour % 12 || 12) + ":" + minutes, hour < 12 ? "AM" : "PM"];
  }
  const [startTime, startPeriod] = twelveHour(start);
  const [endTime, endPeriod] = twelveHour(end);
  return startTime + (startPeriod === endPeriod ? "" : " " + startPeriod) + " – " + endTime + " " + endPeriod;
}
