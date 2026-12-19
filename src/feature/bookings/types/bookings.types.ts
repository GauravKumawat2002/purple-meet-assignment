import type { BookingSummary } from "@/types/api.types";

export type BookingRequest = {
  mode: BookingSummary["mode"];
  id: string;
  name: string;
  handle: string;
  history: string;
  call: string;
  amount: string;
  expires: string;
  time: string;
  message: string;
  conflictingRequests: number;
  photo?: string;
};

export type UpcomingBooking = {
  mode: BookingSummary["mode"];
  id: string;
  revision: number;
  name: string;
  day: string;
  date: string;
  shortTime: string;
  time: string;
  photo?: string;
};

export type CallStage = "upcoming" | "soon" | "live";
