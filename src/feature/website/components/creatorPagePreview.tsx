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
    <section aria-label="Creator website preview" className="panel min-w-0 overflow-hidden shadow-[0_7px_24px_#18171d12]" style={{ "--site-accent": accent, fontFamily: font + ", sans-serif" } as CSSProperties}>
      <div className="flex h-[43px] items-center gap-2 bg-[#f0efec] px-4">
        {[0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-[#cbcbcb]" />)}
        <span className="ml-2 min-w-0 truncate rounded-full bg-white px-4 py-1 text-xs text-subtle">{address}</span>
      </div>
      <div tabIndex={0} aria-label="Scrollable website content" className="preview-scroll h-[min(64dvh,718px)] min-h-[470px] overflow-auto">
        <nav className="flex min-h-[40px] items-center gap-4 border-b border-line px-[21px] text-[9px]">
          <button className={filter === "All" ? "underline underline-offset-4" : ""} onClick={() => setFilter("All")}>Home</button>
          <button className={filter === "Members Only" ? "underline underline-offset-4" : ""} onClick={() => setFilter("Members Only")}>Exclusive</button>
          <Link href="/auth" className="ml-auto">Log In</Link>
          <button className="rounded bg-[var(--site-accent)] px-3 py-2 text-white" onClick={() => setNotice("You’re viewing the example creator site.")}>Subscribe</button>
        </nav>
        {notice && <p role="status" className="bg-wash px-4 py-2 text-xs">{notice} <button className="float-right" aria-label="Dismiss preview message" onClick={() => setNotice("")}>×</button></p>}
        <div className="grid gap-3 p-3 text-[9px] sm:grid-cols-[1fr_1.45fr_.8fr] sm:p-6 xl:px-[42px] xl:pt-7">
          <aside>
            <div className="overflow-hidden rounded-[12px] bg-[#f0efec] text-center">
              <Image src="/design/creatorHero.png" alt="Yoga pose at sunset" width={422} height={440} className="aspect-[.96] w-full object-cover" />
              <Image src="/design/creatorAvatar.png" alt="" width={60} height={60} className="relative mx-auto -mt-7 size-[60px] rounded-full border-2 border-[var(--site-accent)] object-cover" />
              <h2 className="mt-1 text-xs font-semibold">Maya Chen</h2>
              <p className="p-2 leading-tight">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.</p>
              <div className="mb-2 flex justify-center gap-1.5 px-2">
                <button className="rounded bg-[var(--site-accent)] px-2 py-1.5 text-white" onClick={() => setNotice("You’re viewing the example creator site.")}>Subscribe</button>
                <button className="rounded bg-white px-2 py-1.5" onClick={() => setNotice("Connect is shown here as a creator site preview.")}>Connect</button>
              </div>
            </div>
            <div className="mt-3 overflow-hidden rounded-xl bg-[#f0efec] p-2">
              <h3 className="mb-2 font-semibold">Highlights</h3>
              <div className="flex gap-1.5 overflow-x-auto">
                {previewHighlights.map((item) => <button className="shrink-0 text-[7px]" key={item} onClick={() => setNotice(item + " highlight selected.")}><Image src="/design/brandMark.png" width={28} height={28} alt="" className="mb-1 rounded-full" />{item}</button>)}
              </div>
            </div>
          </aside>
          <div className="min-w-0">
            <div aria-label="Filter posts" className="flex flex-wrap gap-1">
              {filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)} className={"rounded-full border border-line px-2 py-1 " + (item === filter ? "bg-label text-white" : "")}>{item}</button>)}
            </div>
            <h3 className="mt-1.5 mb-1 font-semibold">Recent</h3>
            {posts.map(({ id, time, body, kind }) => (
              <article key={id} className="border-b border-line py-2">
                <p className="mb-1.5 text-[8px] text-subtle">{time}</p>
                {kind === "grid" && <div className={"grid aspect-[1.6] grid-rows-2 gap-px overflow-hidden rounded-[9px] bg-white " + (id === "market" ? "grid-cols-[2.75fr_1fr_1fr]" : "grid-cols-[1.4fr_1fr]")}>
                  {(id === "market" ? [0, 1, 2, 3, 4] : [0, 1, 2]).map((cell) => <div key={cell} className={"relative grid place-items-center bg-[#cecdca] " + (cell === 0 ? "row-span-2" : id === "market" && cell === 4 ? "bg-[#858480]" : "")}><DesignIcon name="photo" size={21} />{id === "market" && cell === 4 && <span className="absolute text-xs text-white">+3</span>}</div>)}
                </div>}
                {kind === "photo" && <Image src="/design/morningFlatlay.png" alt="Morning routine flatlay" width={604} height={308} className="w-full rounded-[8px]" />}
                {(kind === "video" || kind === "locked") && <div className="grid aspect-video place-items-center rounded-lg bg-[#cecdca]">{kind === "locked" ? <button className="rounded bg-[var(--site-accent)] px-2 py-1 text-white" onClick={() => setNotice("This is a sample members-only post.")}>Unlock · ₹99</button> : <span className="rounded bg-ink px-2 py-1 text-white">▶ 0:48</span>}</div>}
                {kind === "audio" && <button className="rounded bg-wash px-2 py-1" onClick={() => setNotice("This is a sample audio post.")}>▶ 1:12</button>}
                <p className="mt-1 leading-relaxed">{id === "yoga" && !expanded ? body.slice(0, body.indexOf(" most")) + "…" : body}</p>
                {id === "yoga" && <button type="button" className="mt-1 text-[8px] underline" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "see less" : "see more"}</button>}
                {kind === "poll" && <div className="mt-2 grid gap-1">{["HIIT", "Yoga Flow"].map((choice) => <button key={choice} aria-pressed={poll === choice} className="rounded bg-wash px-2 py-1 text-left" onClick={() => setPoll(choice)}>{choice} {poll && (choice === "HIIT" ? "62%" : "38%")}</button>)}</div>}
              </article>
            ))}
          </div>
          <aside>
            <div className="min-h-[154px] rounded-[14px] bg-[radial-gradient(circle_at_top_right,#756595,transparent_48%),linear-gradient(145deg,var(--site-accent),#1b1629_70%)] p-3 text-white">
              <p className="text-[7px] uppercase">Upcoming event</p>
              <h3 className="mt-9 text-[11px] leading-tight">Live Q&amp;A: Building a Slow Morning Routine</h3>
              <p className="mt-1 text-[8px]">Sun, Aug 24 · 7:00 PM</p>
              <button aria-pressed={reminder} className="mt-1 rounded bg-white px-2 py-1 text-[8px] text-ink" onClick={() => setReminder(!reminder)}>{reminder ? "Reminder set" : "Set Reminder"}</button>
            </div>
            <h3 className="mt-4 text-[10px] font-semibold">Subscriptions</h3>
            {[["Community", "₹199", "Community posts & Lives"], ["Inner Circle", "₹599", "Everything + 1:1 access"]].map(([title, price, detail]) => <div key={title} className="mt-2 rounded-lg bg-[#f0efec] p-2"><h4>{title}</h4><p className="my-1 text-xs">{price}<span className="text-[8px]"> /mo</span></p><p>{detail}</p><button className="mt-2 w-full rounded bg-[var(--site-accent)] py-1 text-white" onClick={() => setNotice("This is a sample subscription.")}>Subscribe</button></div>)}
          </aside>
        </div>
        <p className="border-t border-line p-4 text-center text-[9px] text-muted">© 2026 Maya Chen · creators.app/mayachen</p>
      </div>
    </section>
  );
}
