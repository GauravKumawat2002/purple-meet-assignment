"use client";

import Link from "next/link";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { useCreatorProfileQuery } from "@/feature/auth/queries/auth.queries";
import { useWebsiteQuery } from "@/feature/website/queries/website.queries";
import { useAvailabilityQuery } from "../queries/bookings.queries";
import { DesignIcon } from "@/components/designIcon";
import { DashboardShell } from "./dashboardShell";

/** Renders the first-time booking introduction with the availability entry point. */
export function BookingSetupScreen() {
  const profile = useCreatorProfileQuery();
  const availability = useAvailabilityQuery(Boolean(profile.data));
  const website = useWebsiteQuery(Boolean(profile.data));
  const loading = availability.isLoading || website.isLoading || profile.isLoading;
  const done = Number(Boolean(availability.data?.revision)) + Number(Boolean(website.data?.bookingLinkPublished));
  return (
    <DashboardShell>
      <div className="xl:ml-1.5 xl:pt-2">
      <header>
        <h1 className="text-[28px] leading-[36px] font-semibold">Bookings</h1>
        <p className="mt-1 text-sm leading-[18px] text-muted">Get booked for 1:1 calls by fans and brands.</p>
      </header>
      <section className="relative mt-5 grid min-h-[404px] items-center overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-14 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] xl:gap-10 xl:py-0">
        <div className="relative z-10 max-w-[582px]">
          <p className="text-xs font-semibold tracking-[.14em] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
          <h2 className="mt-[18px] text-[clamp(30px,3.1vw,38px)] leading-[1.21] font-semibold">Get paid for your time,<br />and let brands come to you</h2>
          <p className="mt-[18px] max-w-[520px] leading-[25px] text-[#c8c7d0]">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
          <Link href="/bookings/availability" className="button mt-[18px] min-h-12 border-white bg-white px-[21px] text-[15px] font-semibold text-ink">Set up bookings <DesignIcon name="external" size={20} /></Link>
          <p className="mt-[18px] text-[13px] leading-[17px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <div aria-hidden="true" className="relative hidden h-[300px] xl:block">
          <div className="absolute top-1/2 left-[calc(100%-130px)] size-[420px] -translate-1/2 rounded-full border border-white/10 before:absolute before:inset-[120px] before:rounded-full before:border before:border-white/10 after:absolute after:inset-[60px] after:rounded-full after:border after:border-white/10" />
          <div className="absolute top-[70px] left-10 grid w-[260px] rotate-3 gap-2.5 rounded-[14px] bg-white p-4 text-[13px] leading-[17px] font-semibold text-ink shadow-xl">
            <div className="flex items-center gap-2"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-wash">P</span><span>Priya Sharma<span className="mt-px block text-[11px] leading-[14px] font-normal text-muted">Video · 30 min · Thu 4:00 PM</span></span><span className="ml-auto">₹1,500</span></div>
            <div className="flex gap-1.5 text-center"><span className="basis-1/2 rounded-lg border border-line py-2">Decline</span><span className="basis-1/2 rounded-lg bg-ink py-2 text-white">Accept</span></div>
          </div>
          <span className="absolute top-[210px] right-12 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[11px] leading-[14px] font-semibold text-ink"><DesignIcon name="handshake" size={12} /> Nike wants a collab call</span>
        </div>
      </section>
      <section className="panel mt-5 min-h-[257px] rounded-[20px] p-6 sm:px-7 sm:pt-[18px] sm:pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow text-xs font-semibold text-muted">Get started · 2 steps + optional setup</p>
          {loading ? <SkeletonBlock className="h-4 w-32" /> : (
            <p className="flex items-center gap-1 text-xs text-subtle" title="Save your hours and prices, then publish your booking link">
              {[1, 2].map((step) => <span aria-hidden="true" key={step} className={"h-1 w-7 rounded-full " + (done >= step ? "bg-ink" : "bg-line")} />)}
              <span className="ml-1">{availability.isError || website.isError || profile.isError ? "Progress unavailable" : done + " of 2 done"}</span>
            </p>
          )}
        </div>
        <div className="mt-[42px] grid gap-6 md:grid-cols-2 xl:gap-[58px]">
          <div><span className="inline-grid size-8 place-items-center rounded-lg bg-wash text-sm">1</span><h2 className="mt-2 text-[17px] leading-[22px] font-semibold">Set your hours &amp; prices</h2><p className="mt-2.5 text-sm leading-[21px] text-muted">Pick when people can book you and what each call costs — all on one page.</p><Link className="button button-dark mt-5 text-[13px] font-semibold" href="/bookings/availability"><DesignIcon name="calendar" className="brightness-0 invert" /> Set hours &amp; prices</Link></div>
          <div><span className="inline-grid size-8 place-items-center rounded-lg bg-wash text-sm">2</span><h2 className="mt-2 text-[17px] leading-[22px] font-semibold">Let AI take brand calls <span className="ml-1 rounded-full bg-wash px-2 py-1 text-xs text-muted">Optional</span></h2><p className="mt-2.5 text-sm leading-[21px] text-muted">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></div>
        </div>
      </section>
      </div>
    </DashboardShell>
  );
}
