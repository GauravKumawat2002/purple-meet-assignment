import type { TimeSlot } from "../data/availability.data";

const halfHours = Array.from({ length: 48 }, (_, index) =>
  String(Math.floor(index / 2)).padStart(2, "0") + (index % 2 ? ":30" : ":00"),
);

/** Lists selectable local times, retaining existing minute values and allowing adjacent intervals. */
export function timeOptions(slots: TimeSlot[], index: number, edge: keyof TimeSlot) {
  const current = slots[index];
  const values = new Set([...halfHours, "23:59", ...slots.flatMap(({ start, end }) => [start, end])]);
  return [...values].sort().flatMap((value) => {
    const range = { ...current, [edge]: value };
    if (range.start >= range.end) return [];
    const inUse = slots.some(({ start, end }, i) =>
      i !== index && range.start < end && range.end > start,
    );
    const hour = Number(value.slice(0, 2));
    const label = (hour % 12 || 12) + value.slice(2) + (hour < 12 ? " AM" : " PM");
    return [{ value, label, inUse }];
  });
}
