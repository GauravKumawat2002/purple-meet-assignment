export type BookingRequest = {
  id: string;
  name: string;
  handle: string;
  history: string;
  call: string;
  amount: string;
  expires: string;
  time: string;
  message: string;
  conflict?: boolean;
  photo?: string;
};

export type UpcomingBooking = {
  id: string;
  revision: number;
  name: string;
  day: string;
  date: string;
  time: string;
  photo?: string;
};

export type CallStage = "upcoming" | "soon" | "live";
