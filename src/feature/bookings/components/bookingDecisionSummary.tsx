import { DesignIcon } from "@/components/designIcon";
import type { BookingSummary } from "@/types/api.types";

type Props = { bookings: BookingSummary[]; pending: BookingSummary[]; now: number };

/** Summarizes remaining requests and booked value after a decline without claiming a payment. */
export function BookingDecisionSummary({ bookings, pending, now }: Props) {
  const today = new Date(now);
  const month = today.toLocaleDateString("en-IN", { month: "short" });
  const brands = pending.filter((item) => item.category === "brand").length;
  const confirmed = bookings.filter((item) => item.status === "accepted");
  const upcoming = confirmed.map((item) => Date.parse(item.startsAt))
    .filter((time) => time > now && time < now + 7 * 86_400_000)
    .sort((a, b) => a - b);
  const next = upcoming[0] && new Date(upcoming[0]).toLocaleString("en-IN", {
    weekday: "short", hour: "numeric", minute: "2-digit",
  });
  const value = confirmed.reduce((sum, item) => {
    const start = new Date(item.startsAt);
    return start.getMonth() === today.getMonth() && start.getFullYear() === today.getFullYear()
      ? sum + (item.priceRupees ?? 0)
      : sum;
  }, 0);

  return (
    <section className="grid grid-cols-2 gap-4" aria-label="Booking summary after decline">
      <div className="panel min-h-[139px] p-3">
        <h2 className="flex items-center gap-2 text-[13px] leading-[17px] font-medium text-muted">
          <DesignIcon name="clock" size={19} /> Needs your response
        </h2>
        <p className="mt-2 text-2xl leading-[31px] font-semibold">{String(pending.length).padStart(2, "0")}</p>
        <p className="mt-2 text-xs text-subtle">{pending.length - brands} from fans · {brands} from brands</p>
      </div>
      <div className="panel min-h-[139px] p-3">
        <h2 className="flex items-center gap-2 text-[13px] leading-[17px] font-medium text-muted">
          <DesignIcon name="calendar" size={19} /> Upcoming this week
        </h2>
        <p className="mt-2 text-2xl leading-[31px] font-semibold">{String(upcoming.length).padStart(2, "0")}</p>
        <p className="mt-2 text-xs text-subtle">{next ? "Next · " + next : "No calls this week"}</p>
      </div>
      <div className="panel col-span-2 min-h-[122px] p-5">
        <h2 className="flex items-center gap-2 text-[13px] leading-[17px] font-medium text-muted">
          <DesignIcon name="wallet" size={18} /> Booked call value · {month}
        </h2>
        <p className="mt-1 text-2xl leading-[31px] font-semibold">₹{value.toLocaleString("en-IN")}</p>
        <p className="mt-2 text-xs text-subtle">Payments are handled directly with guests.</p>
      </div>
    </section>
  );
}
