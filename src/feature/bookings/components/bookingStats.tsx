import { DesignIcon } from "@/components/designIcon";
import { bookingStats } from "../data/bookings.data";

/** Shows the four summary metrics in the sample booking dashboard. */
export function BookingStats() {
  return (
    <section aria-label="Booking statistics" className="mt-8 grid grid-cols-2 gap-3 border-b border-line pb-6 sm:gap-6 xl:grid-cols-4">
      {bookingStats.map((stat) => <article key={stat} className="panel min-h-[134px] rounded-[8px] p-2.5">
        <div className="flex items-start gap-2 min-h-[64px] rounded-[4px] bg-[#f3f3f3] p-2">
          <span className="grid size-5 shrink-0 place-items-center rounded bg-[#e8dff1]"><DesignIcon name="broadcast" size={15} /></span>
          <div><h2 className="text-[15px] leading-tight text-[#666666]">{stat}</h2><p className="mt-1 text-lg leading-none">1,000</p></div>
        </div>
        <p className="mt-5 flex items-center gap-1.5 px-1 text-[15px] text-[#666666]"><DesignIcon name="trend" size={17} /><span><span className="text-green-700">+12</span> from last week</span></p>
      </article>)}
    </section>
  );
}
