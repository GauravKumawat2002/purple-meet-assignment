/** Parses a stored date key as local midnight without shifting the calendar day. */
export function parseDateKey(key: string): Date {
  return new Date(key + "T00:00:00");
}
