"use client";

import Link from "next/link";
import { useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { bookingLink } from "../data/bookings.data";

/** Displays and copies the sample creator booking URL. */
export function BookingLinkPill({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState("");

  /** Copies the displayed booking URL and reports clipboard availability. */
  async function copy() {
    try {
      await navigator.clipboard.writeText("https://" + bookingLink);
      setStatus("Copied");
    } catch {
      setStatus("Couldn’t copy");
    }
  }

  return (
    <div className={compact ? "panel fixed right-4 bottom-4 z-10 flex items-center gap-3 rounded-full px-4 py-2 shadow-lg sm:right-8 sm:bottom-6" : "panel grid gap-3 p-5"}>
      <div className="min-w-0">
        <p className={compact ? "text-[11px] text-subtle" : "text-sm font-medium"}>Your booking page</p>
        {!compact && <p className="mt-1 text-xs text-muted">One link for fans and brands to book from the same hours.</p>}
        <div className="mt-0.5 flex items-center gap-1.5 text-xs"><DesignIcon name={compact ? "globe" : "link"} />{bookingLink}</div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className="button min-h-8 rounded-full px-3 py-1 text-xs" onClick={() => void copy()}>{status || "Copy"}</button>
        <Link href="/website" className="button button-dark min-h-8 rounded-full px-3 py-1 text-xs"><DesignIcon name="external" size={13} className="brightness-0 invert" /> Open</Link>
      </div>
    </div>
  );
}
