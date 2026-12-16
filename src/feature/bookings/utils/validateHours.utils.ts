import { week, type WeekHours } from "../data/availability.data";

/** Identifies the first day with a reversed time range or overlapping hours. */
export function validateHours(hours: WeekHours): string {
  for (const day of week) {
    const ordered = [...hours[day]].sort((a, b) => a.start.localeCompare(b.start));
    if (ordered.some(({ start, end }, index) => !start || !end || start >= end || (index > 0 && start < ordered[index - 1].end))) {
      return "Check " + day + "’s hours. Each time range must end after it starts and can’t overlap another range.";
    }
  }
  return "";
}
