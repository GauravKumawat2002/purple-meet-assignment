import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { AvailabilitySettings, WebsiteSettings } from "@/types/api.types";
import { user } from "./auth.schema";

export const creatorProfile = pgTable("creator_profile", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  avatar: text("avatar").notNull().default(""),
  website: jsonb("website").$type<WebsiteSettings>().notNull().default({ color: "Purple", font: "Geist" }),
  bookingLinkPublished: boolean("booking_link_published").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("creator_profile_username_check", sql`${table.username} ~ '^[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$'`),
  check("creator_profile_name_check", sql`char_length(${table.firstName}) between 1 and 80 and char_length(${table.lastName}) between 1 and 80`),
  check("creator_profile_avatar_check", sql`octet_length(${table.avatar}) <= 200000`),
]);

export const availability = pgTable("availability", {
  creatorId: text("creator_id").primaryKey().references(() => creatorProfile.userId, { onDelete: "cascade" }),
  settings: jsonb("settings").$type<AvailabilitySettings>().notNull(),
  revision: integer("revision").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [check("availability_revision_check", sql`${table.revision} > 0`)]);

export const bookingStatus = pgEnum("booking_status", ["pending", "accepted", "declined", "cancelled"]);
export const bookingCategory = pgEnum("booking_category", ["fan", "brand"]);
export const callMode = pgEnum("call_mode", ["video", "voice"]);

export const booking = pgTable("booking", {
  id: uuid("id").primaryKey().defaultRandom(),
  creatorId: text("creator_id").notNull().references(() => creatorProfile.userId, { onDelete: "cascade" }),
  guestId: text("guest_id").references(() => user.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  handle: text("handle").notNull().default(""),
  category: bookingCategory("category").notNull(),
  mode: callMode("mode").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  status: bookingStatus("status").notNull().default("pending"),
  priceRupees: integer("price_rupees"),
  message: text("message").notNull().default(""),
  photo: text("photo"),
  revision: integer("revision").notNull().default(0),
  declineReason: text("decline_reason"),
  declineMessage: text("decline_message"),
  shareLink: boolean("share_link"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("booking_creator_status_start_idx").on(table.creatorId, table.status, table.startsAt),
  index("booking_guest_idx").on(table.guestId),
  check("booking_time_order", sql`${table.startsAt} < ${table.endsAt}`),
  check("booking_nonnegative_price", sql`${table.priceRupees} is null or ${table.priceRupees} >= 0`),
  check("booking_nonnegative_revision", sql`${table.revision} >= 0`),
  check("booking_pending_expires", sql`${table.status} <> 'pending' or ${table.expiresAt} is not null`),
]);

export const throttle = pgTable("api_throttle", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetsAt: timestamp("resets_at", { withTimezone: true }).notNull(),
}, (table) => [index("api_throttle_expiry_idx").on(table.resetsAt)]);
