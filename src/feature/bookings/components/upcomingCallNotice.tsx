"use client";

import Link from "next/link";
import { useBookingClock } from "../hooks/useBookingClock.hook";
import { useBookingsQuery } from "../queries/bookings.queries";
import { useUpcomingCallNoticeStore } from "../store/upcomingCallNotice.store";
import { bookingWindow } from "../utils/bookingWindow.utils";
import { UpcomingCallNoticeSkeleton } from "./skeletons/upcomingCallNotice.skeleton";

type Props = {
  aboveFooter?: boolean;
  belowHeader?: boolean;
  onOpenLobby?: (bookingId: string) => void;
};

/** Shows the next confirmed call during its join window on creator workspace pages. */
export function UpcomingCallNotice({ aboveFooter, belowHeader, onOpenLobby }: Props) {
  const { data, isLoading } = useBookingsQuery();
  const now = useBookingClock();
  const muted = useUpcomingCallNoticeStore((state) => state.muted);
  const mute = useUpcomingCallNoticeStore((state) => state.mute);
  const cardClassName = [
    "panel pointer-events-none fixed right-4 left-4 z-10 max-w-[360px] rounded-2xl p-4 shadow-[0_12px_36px_#18171d26] sm:left-auto sm:w-[360px] lg:right-6 lg:bottom-auto",
    aboveFooter ? "bottom-24" : "bottom-5",
    belowHeader ? "lg:top-24" : "lg:top-6",
  ].join(" ");
  if (isLoading) return <UpcomingCallNoticeSkeleton className={cardClassName} />;

  const next = data?.filter((item) => {
    const stage = bookingWindow(item, now);
    return stage === "soon" || stage === "live";
  }).sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  if (!next) return null;

  const stage = Date.parse(next.startsAt) <= now ? "live" : "soon";
  if (muted?.bookingId === next.id && muted.stage === stage && muted.until > now) return null;

  const startsAt = Date.parse(next.startsAt);
  const minutes = Math.ceil((startsAt - now) / 60_000);
  const duration = Math.round((Date.parse(next.endsAt) - startsAt) / 60_000);
  const firstName = next.name.trim().split(/\s+/)[0];
  const action = stage === "live" ? "Join now" : "Open lobby";

  const joinStyle = "button pointer-events-auto min-h-[35px] px-2 text-[13px] " +
    (stage === "live" ? "button-danger" : "button-dark");

  /** Hides this call's current notification for the remainder of its stage. */
  function dismiss() {
    if (next) mute(next.id, stage, Number.POSITIVE_INFINITY);
  }

  return (
    <section aria-label="Upcoming call notification" className={cardClassName}>
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-wash text-[15px] font-semibold text-label">{next.name.charAt(0)}</span>
        <div className="min-w-0 grow" aria-live="polite">
          <p className={"eyebrow leading-[14px] font-semibold " + (stage === "live" ? "text-red-600" : "")}>{stage === "live" ? "● Live now" : "Starts in " + minutes + " min"}</p>
          <h2 className={"mt-[3px] text-[15px] leading-5 font-semibold [overflow-wrap:anywhere] " + (stage === "live" ? "min-h-10" : "")}>{stage === "live" ? "Your call with " + firstName + " has started" : "Your call with " + firstName + " is coming up"}</h2>
          <p className="mt-[3px] truncate text-xs leading-4 text-muted">{next.name} · {next.mode === "video" ? "Video" : "Voice"} · {duration} min</p>
        </div>
        <button type="button" className="pointer-events-auto w-3 self-start text-base leading-[17px] text-muted" aria-label="Dismiss notification" onClick={dismiss}>×</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 font-semibold">
        {stage === "soon" ? (
          <button type="button" className="button pointer-events-auto min-h-[35px] px-2 text-[13px]" onClick={() => mute(next.id, stage, now + 5 * 60_000)}>Remind me in 5 min</button>
        ) : (
          <button type="button" className="button pointer-events-auto min-h-[35px] px-2 text-[13px]" onClick={dismiss}>Dismiss</button>
        )}
        {onOpenLobby ? (
          <button type="button" className={joinStyle} onClick={() => onOpenLobby(next.id)}>{action}</button>
        ) : (
          <Link className={joinStyle} href={"/bookings?lobby=" + encodeURIComponent(next.id)}>{action}</Link>
        )}
      </div>
    </section>
  );
}
