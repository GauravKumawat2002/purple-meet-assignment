import { DesignIcon } from "@/components/designIcon";
import { CallModeIcon } from "./callModeIcon";
import type { BookingRequest } from "../types/bookings.types";
import { PersonAvatar } from "./personAvatar";

type Props = { request: BookingRequest; showMessage?: boolean; pending?: boolean; onDetails: () => void; onDecline: () => void; onAccept: () => void };

/** Displays a pending booking request and its three available actions. */
export function BookingRequestCard({ request, showMessage, pending, onDetails, onDecline, onAccept }: Props) {
  return (
    <article className="panel grid gap-3.5 p-4 sm:p-5">
      <div className="flex min-h-12 justify-between gap-3">
        <div className="flex min-w-0 gap-2">
          <PersonAvatar name={request.name} photo={request.photo} size={24} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="text-[15px] leading-5 font-semibold wrap-anywhere">{request.name}</h3><span className="inline-flex items-center gap-1.5 text-[11px] leading-[14px] font-medium text-label"><CallModeIcon mode={request.mode} size={12} />{request.call}</span></div>
            <p className="mt-1 text-[13px] leading-[17px] wrap-anywhere text-muted">{request.handle} · {request.history}</p>
          </div>
        </div>
        <div className="grid shrink-0 content-start justify-items-end gap-1.5"><p className="text-[15px] leading-5 font-semibold">{request.amount}</p><span className="flex items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 py-1 text-[11px] leading-[14px] font-medium text-[#b06810]"><DesignIcon name="clock" size={12} />Respond in {request.expires}</span></div>
      </div>
      <div className="grid gap-2">
        <p className="flex items-center gap-1.5 text-[13px] leading-[17px] font-medium text-label"><DesignIcon name="calendar" size={14} />{request.time}</p>
      {request.conflictingRequests > 0 && (
        <p className="flex w-fit items-center gap-1.5 rounded-full bg-wash px-2 py-1 text-[11px] leading-[14px] font-medium text-label">
          <DesignIcon name="clock" size={12} />
          {request.conflictingRequests} other {request.conflictingRequests === 1 ? "request" : "requests"} for this time · the first one you accept gets the slot
        </p>
      )}
      {showMessage && request.message && <p className="text-[13px] leading-[19px] wrap-anywhere text-muted">“{request.message}”</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="inline-flex items-center gap-2 text-[13px] font-medium text-label" onClick={onDetails}>View details <DesignIcon name="chevron" size={12} /></button>
        <div className="flex items-center gap-2.5 font-semibold">
          <button type="button" className="button min-h-[35px] px-3.5 py-1 text-[13px]" disabled={pending} onClick={onDecline}>Decline</button>
          <button type="button" className="button button-dark min-h-[33px] px-3.5 py-1 text-[13px]" disabled={pending} onClick={onAccept}>Accept</button>
        </div>
      </div>
    </article>
  );
}
