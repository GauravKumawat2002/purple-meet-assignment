import { and, desc, eq, gt, lt, ne, sql } from "drizzle-orm";
import type { BookingAction, BrandCall } from "@/types/api.types";
import type { Database } from "../db/database";
import { availability, booking, creatorProfile } from "../db/platform.schema";
import { ApiError } from "../http/apiError";
import { defaultAvailability } from "./availability.service";
import { bookingSummary } from "./booking.serializers";

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

const day = 24 * 60 * 60_000;

/** Locks one creator row before writes that can affect the same booking slot. */
export async function lockCreator(tx: Transaction, creatorId: string) {
  const [creator] = await tx.select({ id: creatorProfile.userId }).from(creatorProfile)
    .where(eq(creatorProfile.userId, creatorId)).for("update");
  if (!creator) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
}

/** Rejects an overlapping accepted booking, allowing adjacent slot boundaries. */
export async function checkBookingCollision(tx: Transaction, creatorId: string, starts: Date, ends: Date, exclude?: string) {
  const [overlap] = await tx.select({ id: booking.id }).from(booking)
    .where(and(eq(booking.creatorId, creatorId), eq(booking.status, "accepted"),
      lt(booking.startsAt, ends), gt(booking.endsAt, starts), exclude ? ne(booking.id, exclude) : undefined))
    .limit(1);
  if (overlap) throw new ApiError(409, "SLOT_TAKEN", "Another call already uses this time.");
}

/** Reads up to 200 of the actor's bookings in reverse chronological order. */
export async function listBookings(db: Database, actorId: string) {
  const rows = await db.select().from(booking).where(eq(booking.creatorId, actorId)).orderBy(desc(booking.startsAt), desc(booking.id)).limit(200);
  return rows.map(bookingSummary);
}

/** Schedules an owned brand call with a server-defined duration and no overlapping confirmed call. */
export async function scheduleBrandCall(db: Database, actorId: string, input: BrandCall) {
  const startsAt = new Date(input.startsAt);
  const now = Date.now();
  if (startsAt.getTime() <= now || startsAt.getTime() > now + 365 * day) {
    throw new ApiError(422, "INVALID_BOOKING_TIME", "Choose a future start time within one year.");
  }
  const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
  return db.transaction(async (tx) => {
    await lockCreator(tx, actorId);
    await checkBookingCollision(tx, actorId, startsAt, endsAt);
    const [created] = await tx.insert(booking).values({
      creatorId: actorId, name: input.name, category: "brand", mode: "video", startsAt, endsAt, status: "accepted",
    }).returning();
    return bookingSummary(created);
  });
}

/** Applies an ownership-scoped, versioned booking action in a creator-serialized transaction. */
export async function editBooking(db: Database, actorId: string, id: string, input: BookingAction) {
  return db.transaction(async (tx) => {
    await lockCreator(tx, actorId);
    const [current] = await tx.select().from(booking).where(and(eq(booking.id, id), eq(booking.creatorId, actorId)));
    if (!current) throw new ApiError(404, "BOOKING_NOT_FOUND", "Booking not found.");
    if (current.revision !== input.revision) throw new ApiError(409, "STALE_BOOKING", "This booking changed. Refresh and try again.");

    const now = new Date();
    const required = input.action === "undo-decline" ? "declined" : input.action === "cancel" ? "accepted" : "pending";
    if (current.status !== required || current.startsAt <= now || (required !== "accepted" && (!current.expiresAt || current.expiresAt <= now))) {
      throw new ApiError(409, "INVALID_BOOKING_STATE", "This booking is no longer eligible for that action.");
    }
    if (input.action === "undo-decline" && now.getTime() - current.updatedAt.getTime() > 60_000) {
      throw new ApiError(409, "UNDO_EXPIRED", "This decline can no longer be undone.");
    }
    if (input.action === "accept") {
      const [schedule] = await tx.select({ settings: availability.settings }).from(availability).where(eq(availability.creatorId, actorId));
      const rules = (schedule?.settings ?? defaultAvailability).rules;
      const minutes = current.category === "fan" ? Number.parseInt(rules.break, 10) || 0 : 0;
      await checkBookingCollision(tx, actorId, new Date(current.startsAt.getTime() - minutes * 60_000), new Date(current.endsAt.getTime() + minutes * 60_000), id);
    }

    const [updated] = await tx.update(booking).set({
      status: input.action === "accept" ? "accepted" : input.action === "decline" ? "declined" : input.action === "cancel" ? "cancelled" : "pending",
      revision: sql`${booking.revision} + 1`,
      updatedAt: now,
      declineReason: input.action === "decline" ? input.reason : null,
      declineMessage: input.action === "decline" ? input.message : null,
      shareLink: input.action === "decline" ? input.shareLink : null,
    }).where(and(eq(booking.id, id), eq(booking.creatorId, actorId), eq(booking.revision, input.revision))).returning();
    if (!updated) throw new ApiError(409, "STALE_BOOKING", "This booking changed. Refresh and try again.");
    return bookingSummary(updated);
  });
}

/** Cancels only future accepted bookings owned by the actor and returns the changed count. */
export async function cancelUpcoming(db: Database, actorId: string) {
  return db.transaction(async (tx) => {
    await lockCreator(tx, actorId);
    const now = new Date();
    const cancelled = await tx.update(booking).set({
      status: "cancelled", updatedAt: now, revision: sql`${booking.revision} + 1`,
    }).where(and(eq(booking.creatorId, actorId), eq(booking.status, "accepted"), gt(booking.startsAt, now)))
      .returning({ id: booking.id });
    return { count: cancelled.length };
  });
}
