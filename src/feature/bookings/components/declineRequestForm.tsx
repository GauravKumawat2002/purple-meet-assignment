"use client";

import { useState } from "react";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { DesignIcon } from "@/components/designIcon";
import { declineReasons } from "../data/bookings.data";
import type { BookingRequest } from "../types/bookings.types";

type Reason = typeof declineReasons[number];
type Props = { request: BookingRequest; error?: string; pending?: boolean; onClose: () => void; onDecline: (reason: Reason, message: string, shareLink: boolean) => void };

/** Collects the selected decline reason and optional note before updating the demo request. */
export function DeclineRequestForm({ request, error, pending, onClose, onDecline }: Props) {
  const [reason, setReason] = useState<Reason>(declineReasons[0]);
  const [message, setMessage] = useState("");
  const [share, setShare] = useState(true);
  const name = request.name.split(" ")[0];
  return (
    <SurfaceDialog titleId="decline-title" onClose={onClose}>
      <form className="grid gap-4 p-6 sm:p-7" onSubmit={(event) => { event.preventDefault(); onDecline(reason, message, share); }}>
        <div className="flex justify-between gap-2"><div><h2 id="decline-title" className="text-xl">Decline {name}’s request?</h2><p className="mt-1 text-[13px] text-muted">{request.time} · {request.call} · {request.amount}</p></div><button type="button" aria-label="Close" onClick={onClose} className="self-start text-xl text-muted">×</button></div>
        <fieldset>
          <legend className="mb-2 text-[13px]">Reason</legend>
          <div className="flex flex-wrap gap-2">{declineReasons.map((option) => <label key={option} className="cursor-pointer">
            <input className="peer sr-only" type="radio" name="decline-reason" checked={reason === option} onChange={() => setReason(option)} />
            <span className="inline-block rounded-full border border-line px-3 py-1.5 text-[13px] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2">{option}</span>
          </label>)}</div>
        </fieldset>
        <label className="grid gap-1 text-[13px]"><span>Message for {name} <span className="text-subtle">(optional)</span></span><span className="text-xs text-muted">{name} will see this. A short note on why helps.</span>
          <textarea placeholder={"e.g. So sorry " + name + ", I’m travelling that day — would love to chat another time!"} className="field min-h-[88px] resize-y py-2" maxLength={300} value={message} onChange={(event) => setMessage(event.target.value)} />
          <span className="text-right text-[11px] text-subtle">{message.length} / 300</span>
        </label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={share} onChange={(event) => setShare(event.target.checked)} className="mt-0.5 size-4 accent-ink" /><span>Send my booking link so {name} can pick another time<span className="block text-xs text-muted">They’ll see your open times for the next 30 days.</span></span></label>
        <p className="flex items-center gap-2 rounded-[10px] bg-wash p-3 text-xs text-label"><DesignIcon name="wallet" />The time slot opens up for others. Any payment is handled outside this app.</p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" className="button" onClick={onClose}>Cancel</button><button type="submit" className="button button-danger" disabled={pending}>{pending ? "Declining…" : "Decline request"}</button></div>
      </form>
    </SurfaceDialog>
  );
}
