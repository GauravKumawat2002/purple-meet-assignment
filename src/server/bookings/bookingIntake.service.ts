import { and, desc, eq, gt } from "drizzle-orm";
import type { z } from "zod";
import { days, type fanRequestSchema } from "@/feature/bookings/schemas/booking.schema";
import type { AvailabilitySettings, GuestBookingRequest } from "@/types/api.types";
import type { Database } from "../db/database";
import { availability, booking, creatorProfile } from "../db/platform.schema";
import { ApiError } from "../http/apiError";
import { defaultAvailability } from "./availability.service";
import { bookingSummary } from "./booking.serializers";
import { checkBookingCollision, lockCreator } from "./booking.service";

const minute = 60_000;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Projects a booking time to the creator's calendar date and wall clock time. */
function localSlot(date: Date, timezone: string) {
  const timeZone = timezone === "Asia/Kolkata (IST)" ? "Asia/Kolkata" : timezone;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return { day: days.find((day) => day === values.weekday), date: values.year + "-" + values.month + "-" + values.day, time: values.hour + ":" + values.minute };
}

/** Applies the creator's booking window, operating hours and blackout rule. */
export function validateRequestedSlot(settings: AvailabilitySettings, starts: Date, ends: Date, now: Date): void {
  const until = starts.getTime() - now.getTime();
  const notice = Number.parseInt(settings.rules.notice, 10) * 60 * minute;
  const horizon = Number.parseInt(settings.rules.advance, 10) * 24 * 60 * minute;
  if (until < notice || until > horizon || starts.getUTCSeconds() !== 0 || starts.getUTCMilliseconds() !== 0) {
    throw new ApiError(422, "OUTSIDE_BOOKING_WINDOW", "Choose a time inside the creator’s booking window.");
  }
  const begin = localSlot(starts, settings.timezone);
  const end = localSlot(ends, settings.timezone);
  if (!begin.day || begin.date !== end.date ||
    settings.dates.some((range) => begin.date >= range.start && begin.date <= range.end) ||
    !settings.hours[begin.day].some((slot) => begin.time >= slot.start && end.time <= slot.end && begin.time < end.time)) {
    throw new ApiError(422, "OUTSIDE_AVAILABILITY", "Choose a time within the creator’s available hours.");
  }
}

/** Loads only the selected creator and default or explicitly saved booking settings. */
async function findPublishedCreator(db: Database | Transaction, username: string) {
  const [record] = await db.select({
    id: creatorProfile.userId,
    name: creatorProfile.firstName,
    lastName: creatorProfile.lastName,
    username: creatorProfile.username,
    settings: availability.settings,
  }).from(creatorProfile).leftJoin(availability, eq(availability.creatorId, creatorProfile.userId))
    .where(and(eq(creatorProfile.username, username), eq(creatorProfile.bookingLinkPublished, true)));
  if (!record) throw new ApiError(404, "CREATOR_NOT_FOUND", "This booking link is unavailable.");
  return { ...record, settings: record.settings ?? defaultAvailability };
}

/** Returns the public booking offering without contact data, private notes or guest identities. */
export async function getPublishedBookingPage(db: Database, username: string) {
  const creator = await findPublishedCreator(db, username);
  return {
    username: creator.username,
    name: creator.name + " " + creator.lastName,
    timezone: creator.settings.timezone,
    hours: creator.settings.hours,
    rules: creator.settings.rules,
    pricing: creator.settings.pricing,
  };
}

/** Reads recent booking decisions only for the guest who originally made those requests. */
export async function listGuestBookingRequests(db: Database, username: string, guestId: string): Promise<GuestBookingRequest[]> {
  const creator = await findPublishedCreator(db, username);
  const rows = await db.select({
    id: booking.id,
    mode: booking.mode,
    startsAt: booking.startsAt,
    expiresAt: booking.expiresAt,
    status: booking.status,
    declineMessage: booking.declineMessage,
    shareLink: booking.shareLink,
  }).from(booking).where(and(eq(booking.creatorId, creator.id), eq(booking.guestId, guestId)))
    .orderBy(desc(booking.updatedAt), desc(booking.id)).limit(20);
  const now = new Date();

  return rows.map((row) => ({
    id: row.id,
    mode: row.mode,
    startsAt: row.startsAt.toISOString(),
    status: row.status === "pending" && row.expiresAt && row.expiresAt <= now ? "expired" : row.status,
    decisionMessage: row.status === "declined" ? row.declineMessage || null : null,
    canRebook: row.status === "declined" && row.shareLink === true,
  }));
}

/** Publishes or unpublishes the signed-in creator's public booking link. */
export async function setBookingPublication(db: Database, actorId: string, published: boolean) {
  const [record] = await db.update(creatorProfile).set({ bookingLinkPublished: published, updatedAt: new Date() })
    .where(eq(creatorProfile.userId, actorId)).returning({ username: creatorProfile.username, bookingLinkPublished: creatorProfile.bookingLinkPublished, settings: creatorProfile.website });
  if (!record) throw new ApiError(409, "PROFILE_REQUIRED", "Complete your creator profile first.");
  return record;
}

/** Creates an owned fan request priced by the server with expiry and duplicate checks. */
export async function requestFanCall(db: Database, username: string, actor: { id: string; name: string }, input: z.infer<typeof fanRequestSchema>) {
  return db.transaction(async (tx) => {
    const published = await findPublishedCreator(tx, username);
    await lockCreator(tx, published.id);
    const { id, settings } = await findPublishedCreator(tx, username);
    if (id !== published.id) throw new ApiError(409, "BOOKING_LINK_CHANGED", "Reopen the creator’s booking link.");
    if (actor.id === id) throw new ApiError(422, "SELF_BOOKING", "You cannot book your own call.");

    const now = new Date();
    const startsAt = new Date(input.startsAt);
    const endsAt = new Date(startsAt.getTime() + (input.mode === "video" ? 30 : 15) * minute);
    validateRequestedSlot(settings, startsAt, endsAt, now);
    const breakMinutes = Number.parseInt(settings.rules.break, 10) || 0;
    await checkBookingCollision(tx, id, new Date(startsAt.getTime() - breakMinutes * minute), new Date(endsAt.getTime() + breakMinutes * minute));
    const [duplicate] = await tx.select({ id: booking.id }).from(booking).where(and(
      eq(booking.creatorId, id), eq(booking.guestId, actor.id), eq(booking.startsAt, startsAt), eq(booking.status, "pending"), gt(booking.expiresAt, now),
    )).limit(1);
    if (duplicate) throw new ApiError(409, "DUPLICATE_REQUEST", "You already requested this time.");
    const expiresAt = new Date(Math.min(now.getTime() + 48 * 60 * minute, startsAt.getTime() - 2 * 60 * minute));
    if (expiresAt <= now) throw new ApiError(422, "OUTSIDE_BOOKING_WINDOW", "The call is too soon to request.");
    const [row] = await tx.insert(booking).values({
      creatorId: id, guestId: actor.id, name: actor.name, category: "fan",
      mode: input.mode, startsAt, endsAt, expiresAt, priceRupees: settings.pricing[input.mode], message: input.message,
    }).returning();
    return bookingSummary(row);
  });
}
