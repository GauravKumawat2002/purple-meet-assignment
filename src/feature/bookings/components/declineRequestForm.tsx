"use client";

import { useState } from "react";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { DesignIcon } from "@/components/designIcon";
import { declineReasons } from "../data/bookings.data";
import type { BookingRequest } from "../types/bookings.types";

type Reason = typeof declineReasons[number];
type Props = { request: BookingRequest; error?: string; pending?: boolean; onClose: () => void; onDecline: (reason: Reason, message: string, shareLink: boolean) => void };

/** Collects the decline reason and optional message shown to the guest after the decision. */
export function DeclineRequestForm({ request, error, pending, onClose, onDecline }: Props) {
  const [reason, setReason] = useState<Reason>(declineReasons[0]);
  const [message, setMessage] = useState("");
  const [share, setShare] = useState(true);
  const name = request.name.split(" ")[0];
  return (
    <SurfaceDialog titleId="decline-title" onClose={onClose} className="decline-request-dialog">
      <form className="grid gap-[18px] p-6 sm:p-7" onSubmit={(event) => { event.preventDefault(); if (!pending) onDecline(reason, message, share); }}>
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="decline-title" className="text-[19px] leading-[25px] font-semibold">Decline {name}’s request?</h2>
            <p className="mt-[3px] text-[13px] leading-[17px] text-muted">
              {request.time} · {request.call}{request.amount !== "—" && " · " + request.amount}
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="my-auto text-xl text-muted">×</button>
        </header>
        <fieldset>
          <legend className="mb-2 text-[13px] leading-[17px] font-semibold text-label">Reason</legend>
          <div className="flex flex-wrap gap-2">{declineReasons.map((option, index) => <label key={option} className="cursor-pointer">
            <input className="peer sr-only" type="radio" name="decline-reason" checked={reason === option} onChange={() => setReason(option)} />
            <span className={`inline-flex min-h-[33px] items-center justify-center rounded-full border border-line px-[11px] text-[13px] font-medium text-label peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 ${["sm:min-w-[154px]", "sm:min-w-[155px]", "sm:min-w-[166px]", "sm:min-w-[61px]"][index]}`}>{option}</span>
          </label>)}</div>
        </fieldset>
        <label className="grid gap-1.5 text-[13px] leading-[17px]">
          <span className="font-semibold text-label">Message for {name} <span className="font-normal text-subtle">(optional)</span></span>
          <span className="text-xs leading-[17px] text-muted">{name} will see this. A short note on why helps.</span>
          <span className="relative">
            <textarea placeholder={"e.g. “So sorry " + name + ", I’m travelling that day — would love to chat another time!”"} className="field block h-[91px] resize-none pt-3 pb-6 text-sm leading-[21px] placeholder:text-[#a09fa8]" maxLength={300} value={message} onChange={(event) => setMessage(event.target.value)} />
            <span className="pointer-events-none absolute right-4 bottom-2 text-[11px] leading-[14px] text-subtle">{message.length} / 300</span>
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-sm leading-[18px]">
          <input type="checkbox" checked={share} onChange={(event) => setShare(event.target.checked)} className="size-[18px] shrink-0 accent-ink" />
          <span className="font-medium">Send my booking link so {name} can pick another time<span className="mt-0.5 block text-xs leading-4 font-normal text-muted">They’ll see the rebooking option with your decision.</span></span>
        </label>
        <p className="flex min-h-[37px] items-center gap-2 rounded-[10px] bg-wash px-3 py-2 text-xs leading-[17px] text-label">
          <DesignIcon name="wallet" size={14} />The slot opens up for others. Payments are handled directly with the guest.
        </p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex items-start justify-end gap-2.5 font-semibold">
          <button type="button" className="button min-h-[42px] min-w-[85px]" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-danger min-h-10 min-w-[142px]" disabled={pending}>{pending ? "Declining…" : "Decline request"}</button>
        </div>
      </form>
    </SurfaceDialog>
  );
}
