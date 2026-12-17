"use client";

import { useEffect, useState } from "react";

/** Tracks the current time in milliseconds for the booking countdowns. */
export function useBookingClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(tick);
  }, []);
  return now;
}
