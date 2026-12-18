"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { DesignIcon } from "@/components/designIcon";
import { previewHighlights, previewPosts } from "../data/websitePreview.data";

type Props = { address: string; accent: string; font: string };

/** Renders the scrollable example creator site using the selected font and color. */
export function CreatorPagePreview({ address, accent, font }: Props) {
  const [filter, setFilter] = useState("All");
  const [reminder, setReminder] = useState(false);
  const [poll, setPoll] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const filters = ["All", "Members Only", "Public"];
  const posts = previewPosts.filter(({ kind }) => filter === "All" || (filter === "Members Only" ? kind === "locked" : kind !== "locked"));

  return (
    <section aria-label="Creator website preview" className="panel min-w-0 overflow-hidden rounded-2xl shadow-[0_8px_24px_#0000001a]" style={{ "--site-accent": accent, fontFamily: font + ", sans-serif" } as CSSProperties}>
      <div className="flex h-[43px] items-center gap-2 bg-[#f1f0ec] px-4">
        {[0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-[#cbcbcb]" />)}
        <span className="ml-2 min-w-0 truncate rounded-full bg-white px-4 py-1 text-xs text-subtle">{address}</span>
      </div>
      <div tabIndex={0} aria-label="Scrollable website content" className="preview-scroll h-[min(64dvh,718px)] min-h-[470px] overflow-auto [scrollbar-gutter:stable]">
        <nav className="flex h-10 items-center gap-4 border-b border-line px-[21px] text-[8.8px] font-semibold text-label xl:pr-[50px]">
          <button className={filter === "All" ? "underline underline-offset-4" : ""} onClick={() => setFilter("All")}>Home</button>
          <button className={filter === "Members Only" ? "underline underline-offset-4" : ""} onClick={() => setFilter("Members Only")}>Exclusive</button>
          <Link href="/auth" className="ml-auto">Log In</Link>
          <button className="h-[27px] w-[45px] rounded bg-[var(--site-accent)] text-white" onClick={() => setNotice("You’re viewing the example creator site.")}>Join</button>
        </nav>
        {notice && <p role="status" className="bg-wash px-4 py-2 text-xs">{notice} <button className="float-right" aria-label="Dismiss preview message" onClick={() => setNotice("")}>×</button></p>}
        <div className="grid gap-3 p-3 text-[8.79px] leading-[11px] text-label sm:grid-cols-[1fr_1.43fr_.782fr] sm:p-6 xl:mx-[43px] xl:max-w-[703px] xl:grid-cols-[211fr_302fr_165fr] xl:gap-[12.5px] xl:px-0 xl:pt-[27px]">
          <aside>
            <div className="overflow-hidden rounded-[12px] bg-[#f1f0ec] text-center">
              <Image src="/design/creatorHero.png" alt="Yoga pose at sunset" width={422} height={440} className="aspect-[.96] w-full object-cover" />
              <Image src="/design/creatorAvatar.png" alt="" width={60} height={60} className="relative mx-auto -mt-7 size-[60px] rounded-full border-2 border-[var(--site-accent)] object-cover" />
              <h2 className="mt-0.5 text-xs leading-4 font-semibold">Maya Chen</h2>
              <p className="px-3 py-2 text-[7.69px] leading-[10px] text-muted">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.</p>
              <div className="flex justify-center gap-1.5 px-3 font-semibold">
                <button className="min-h-[27px] grow rounded bg-[var(--site-accent)] px-2 py-1.5 text-white" onClick={() => setNotice("You’re viewing the example creator site.")}>Send Enquiry</button>
                <button className="grow rounded bg-white px-2 py-1.5" onClick={() => setNotice("Connect is shown here as a creator site preview.")}>Connect</button>
              </div>
            </div>
            <div className="mt-[13px] overflow-hidden rounded-[9px] bg-[#f1f0ec] p-[7px]">
              <h3 className="mb-2.5 text-[10px] leading-[13px] font-semibold">Highlights</h3>
              <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
                {previewHighlights.map((item) => <button className="shrink-0 text-[5.5px] leading-[7px]" key={item} onClick={() => setNotice(item + " highlight selected.")}><Image src="/design/brandMark.png" width={28} height={28} alt="" className="mb-0.5 size-[33px] rounded-full" />{item}</button>)}
              </div>
            </div>
          </aside>
          <div className="min-w-0">
            <div aria-label="Filter posts" className="flex flex-wrap gap-1.5 text-[7.69px] font-semibold">
              {filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)} className={"rounded-full border border-line px-2 py-1 " + (item === filter ? "bg-label text-white" : "")}>{item}</button>)}
            </div>
            <h3 className="mt-2 text-[8.24px] font-semibold">Recent</h3>
            {posts.map(({ id, time, body, kind }) => (
              <article key={id} className="border-b border-[#f0eeeb] pt-2 pb-3">
                <p className="mb-1.5 text-[7.14px] text-subtle">{id === "market" && <span className="mr-1 font-semibold">⚑ Pinned</span>}{time}</p>
                {kind === "grid" && <div className={"grid aspect-[302/187] grid-rows-2 gap-px overflow-hidden rounded-[9px] bg-white " + (id === "market" ? "grid-cols-[2.75fr_1fr_1fr]" : "grid-cols-[1.4fr_1fr]")}>
                  {(id === "market" ? [0, 1, 2, 3, 4] : [0, 1, 2]).map((cell) => <div key={cell} className={"relative grid place-items-center bg-[#d0cecb] " + (cell === 0 ? "row-span-2" : id === "market" && cell === 4 ? "bg-[#858480]" : "")}><DesignIcon name="photo" size={21} />{id === "market" && cell === 4 && <span className="absolute text-xs text-white">+3</span>}</div>)}
                </div>}
                {kind === "photo" && <Image src="/design/morningFlatlay.png" alt="Morning routine flatlay" width={604} height={308} className="w-full rounded-[8px]" />}
                {(kind === "video" || kind === "locked") && <div className="grid aspect-video place-items-center rounded-lg bg-[#d0cecb]">{kind === "locked" ? <button className="rounded bg-[var(--site-accent)] px-2 py-1 text-white" onClick={() => setNotice("This is a sample members-only post.")}>Unlock · ₹99</button> : <span className="rounded bg-ink px-2 py-1 text-white">▶ 0:48</span>}</div>}
                {kind === "audio" && <button className="rounded bg-wash px-2 py-1" onClick={() => setNotice("This is a sample audio post.")}>▶ 1:12</button>}
                <p className="mt-1.5 font-medium">{id === "yoga" && !expanded ? body.slice(0, body.indexOf(" most")) + "…" : body}</p>
                {id === "yoga" && <button type="button" className="mt-1 text-[7.14px] font-semibold" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "see less" : "see more"}</button>}
                {kind === "poll" && <div className="mt-2 grid gap-1">{["HIIT", "Yoga Flow"].map((choice) => <button key={choice} aria-pressed={poll === choice} className="rounded bg-wash px-2 py-1 text-left" onClick={() => setPoll(choice)}>{choice} {poll && (choice === "HIIT" ? "62%" : "38%")}</button>)}</div>}
              </article>
            ))}
          </div>
          <aside>
            <div className="min-h-[165px] rounded-[14px] sm:-mt-[11px] bg-[radial-gradient(circle_at_top_right,#756595,transparent_48%),linear-gradient(145deg,var(--site-accent),#1b1629_70%)] p-3 text-white">
              <p className="text-[7px] uppercase">Upcoming event</p>
              <h3 className="mt-[69px] text-[11px] leading-[14px] font-semibold">Live Q&amp;A: Building a Slow Morning Routine</h3>
              <p className="mt-1 text-[8px]">Sun, Aug 24 · 7:00 PM</p>
              <button aria-pressed={reminder} className="mt-1 rounded bg-white px-2 py-1 text-[8px] text-ink" onClick={() => setReminder(!reminder)}>{reminder ? "Reminder set" : "Set Reminder"}</button>
            </div>
            <h3 className="mt-[21px] flex justify-between text-[10px] leading-[13px] font-semibold">Subscriptions <button type="button" className="text-[7px]" onClick={() => setFilter("Members Only")}>View all ›</button></h3>
            {[["Community", "₹199", "Community posts & Lives"], ["Inner Circle", "₹599", "Everything + 1:1 access"]].map(([title, price, detail]) => <div key={title} className="mt-[7px] rounded-[9px] border border-line bg-[#f1f0ec] p-[10px]"><h4 className="font-semibold">{title}</h4><p className="my-1 text-xs font-semibold">{price}<span className="text-[8px]"> /mo</span></p><p className="text-[7px] leading-[9px] text-muted">{detail}</p><button className="mt-1 h-[27px] w-full rounded bg-[var(--site-accent)] font-semibold text-white" onClick={() => setNotice("This is a sample subscription.")}>Subscribe</button></div>)}
          </aside>
        </div>
        <p className="border-t border-line p-4 text-center text-[9px] text-muted">© 2026 Maya Chen · creators.app/mayachen</p>
      </div>
    </section>
  );
}
