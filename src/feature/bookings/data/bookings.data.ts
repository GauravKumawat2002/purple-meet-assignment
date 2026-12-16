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
  name: string;
  day: string;
  date: string;
  time: string;
  photo?: string;
};

export const fanRequests: BookingRequest[] = [
  { id: "priya", name: "Priya Sharma", handle: "@priya.wellness", history: "First-time booking", call: "Video · 30 min", amount: "₹1,500", expires: "22h", time: "Thu, Oct 8 · 4:00 – 4:30 PM", message: "Excited to chat about my wellness routine — first time booking!", conflict: true, photo: "priya" },
  { id: "rohan", name: "Rohan Mehta", handle: "@rohan.lifts", history: "Booked 2 calls before", call: "Voice · 15 min", amount: "₹800", expires: "40h", time: "Fri, Oct 9 · 11:00 – 11:15 AM", message: "Quick fitness Q&A, following up on your last reel.", photo: "rohan" },
];

export const brandRequests: BookingRequest[] = [
  { id: "nike", name: "Nike", handle: "Brand collaboration", history: "First call", call: "Video · 30 min", amount: "—", expires: "18h", time: "Wed, Oct 7 · 11:00 – 11:30 AM", message: "We’d love to discuss a collaboration." },
  { id: "mamaearth", name: "Mamaearth", handle: "Brand collaboration", history: "First call", call: "Video · 30 min", amount: "—", expires: "36h", time: "Thu, Oct 22 · 2:00 – 2:30 PM", message: "Let’s discuss the upcoming campaign." },
];

export const upcomingBookings: UpcomingBooking[] = [
  { id: "kabir", name: "Kabir Singh", day: "Today", date: "5", time: "4:00 – 4:30 PM · Video · 30 min · ₹1,500", photo: "kabir" },
  { id: "ananya", name: "Ananya Rao", day: "Wed", date: "7", time: "6:00 – 6:15 PM · Voice · 15 min · ₹800", photo: "ananya" },
  { id: "meera", name: "Meera Iyer", day: "Sat", date: "10", time: "12:00 – 12:30 PM · Video · 30 min · ₹1,500", photo: "meera" },
];

export const bookingStats = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];

export const declineReasons = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"] as const;

export const bookingLink = "creator.link/aisha";
export const bookingsKey = "creators.bookings";
export type CallStage = "upcoming" | "soon" | "live";
