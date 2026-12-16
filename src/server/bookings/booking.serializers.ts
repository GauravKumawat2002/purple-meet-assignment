import type { BookingSummary } from "@/types/api.types";
import { booking } from "../db/platform.schema";

/** Projects a booking row to the API contract without exposing database ownership or notes. */
export function bookingSummary(row: typeof booking.$inferSelect): BookingSummary {
  return {
    id: row.id, name: row.name, handle: row.handle, category: row.category, mode: row.mode,
    startsAt: row.startsAt.toISOString(), endsAt: row.endsAt.toISOString(), expiresAt: row.expiresAt?.toISOString() ?? null,
    status: row.status, priceRupees: row.priceRupees, message: row.message, revision: row.revision, photo: row.photo,
  };
}
