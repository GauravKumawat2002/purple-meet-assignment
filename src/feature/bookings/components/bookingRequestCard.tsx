import { DesignIcon } from "@/components/designIcon";
import type { BookingRequest } from "../types/bookings.types";
import { PersonAvatar } from "./personAvatar";

type Props = { request: BookingRequest; pending?: boolean; onDetails: () => void; onDecline: () => void; onAccept: () => void };

/** Displays a pending booking request and its three available actions. */
export function BookingRequestCard({ request, pending, onDetails, onDecline, onAccept }: Props) {
  return (
    <article className="panel grid gap-3 p-4 sm:p-5">
      <div className="flex justify-between gap-3">
        <div className="flex min-w-0 gap-2.5">
          <PersonAvatar name={request.name} photo={request.photo} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="text-[15px] font-medium">{request.name}</h3><span className="text-[11px] text-muted">{request.call}</span></div>
            <p className="mt-0.5 text-[13px] text-muted">{request.handle} · {request.history}</p>
          </div>
        </div>
        <div className="grid shrink-0 content-start justify-items-end gap-1"><p className="text-sm">{request.amount}</p><span className="rounded-full bg-[#fdf1e1] px-2.5 py-0.5 text-[11px] text-[#9b5a0b]">Respond in {request.expires}</span></div>
      </div>
      <p className="flex items-center gap-1.5 text-[13px] text-label"><DesignIcon name="calendar" size={14} />{request.time}</p>
      {request.conflictingRequests > 0 && (
        <p className="flex w-fit items-center gap-1.5 rounded-full bg-wash px-2 py-0.5 text-[11px] text-muted">
          <DesignIcon name="clock" size={12} />
          {request.conflictingRequests} other {request.conflictingRequests === 1 ? "request" : "requests"} for this time · the first one you accept gets the slot
        </p>
      )}
      <p className="text-[13px] text-muted">“{request.message}”</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="inline-flex items-center gap-2 text-[13px] text-label" onClick={onDetails}>View details <DesignIcon name="chevron" size={12} /></button>
        <div className="flex gap-2">
          <button type="button" className="button min-h-8 py-1 text-[13px]" disabled={pending} onClick={onDecline}>Decline</button>
          <button type="button" className="button button-dark min-h-8 py-1 text-[13px]" disabled={pending} onClick={onAccept}>Accept</button>
        </div>
      </div>
    </article>
  );
}
