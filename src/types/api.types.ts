import type { z } from "zod";
import type { profileSchema, websiteSettingsSchema } from "@/feature/auth/schemas/auth.schema";
import type { availabilitySchema, bookingActionSchema, brandCallSchema, fanRequestSchema } from "@/feature/bookings/schemas/booking.schema";

export type ApiSuccess<T> = { data: T };
export type ApiFailure = { error: { code: string; message: string; fields?: Record<string, string>; requestId: string } };
export type CreatorProfile = z.infer<typeof profileSchema>;
export type WebsiteSettings = z.infer<typeof websiteSettingsSchema>;
export type AvailabilitySettings = z.infer<typeof availabilitySchema>;
export type AvailabilityResponse = { settings: AvailabilitySettings; revision: number };
export type BookingAction = z.infer<typeof bookingActionSchema>;
export type BrandCall = z.infer<typeof brandCallSchema>;
export type FanBookingInput = z.infer<typeof fanRequestSchema>;
export type PublicBookingPage = Pick<AvailabilitySettings, "hours" | "rules" | "pricing" | "timezone"> & { username: string; name: string };

export type BookingStatus = "pending" | "accepted" | "declined" | "cancelled";
export type GuestBookingRequest = {
  id: string;
  mode: "video" | "voice";
  startsAt: string;
  status: BookingStatus | "expired";
  decisionMessage: string | null;
  canRebook: boolean;
};
export type BookingSummary = {
  id: string;
  name: string;
  handle: string;
  category: "fan" | "brand";
  mode: "video" | "voice";
  startsAt: string;
  endsAt: string;
  expiresAt: string | null;
  status: BookingStatus;
  priceRupees: number | null;
  message: string;
  revision: number;
  photo: string | null;
};
export type AuthCapabilities = { phone: boolean; google: boolean; apple: boolean; recovery: boolean; emailVerification: boolean };
