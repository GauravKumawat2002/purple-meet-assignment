import type { CallStage, UpcomingBooking } from "../data/bookings.data";

type Props = { call: UpcomingBooking; stage: CallStage; onJoin: () => void };

/** Shows the next call, its current join window and lobby action. */
export function NextCallCard({ call, stage, onJoin }: Props) {
  const status = stage === "live" ? "Started 2 min ago" : stage === "soon" ? "in 8 min" : "in 2h 15m";
  return (
    <section className="grid gap-3 rounded-[15px] bg-ink p-5 text-white">
      <div className="flex items-center justify-between gap-2 text-xs"><span className="rounded-full bg-[#302f36] px-2.5 py-1 text-[#dfdce5]">{stage === "live" ? "Live now" : "Next call"}</span><span className="text-[#c4c0cc]">{status}</span></div>
      <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#302f36]">{call.name[0]}</span><div><h2 className="text-[15px]">{call.name}</h2><p className="mt-0.5 text-xs text-[#c4c0cc]">Today · {call.time.split(" – ")[0]} PM · Video · 30 min</p></div></div>
      <button type="button" className="button min-h-[34px] border-transparent bg-white py-1.5 text-xs text-ink disabled:bg-[#302f36] disabled:text-[#bbb7c2]" disabled={stage === "upcoming"} onClick={onJoin}>{stage === "upcoming" ? "Opens at 3:50 PM" : stage === "soon" ? "Join call" : "Join now"}</button>
      <p className="text-xs text-[#aaa6b3]">{stage === "upcoming" ? "You can join 10 minutes before the call." : stage === "soon" ? "Check your camera and mic in the lobby before Kabir joins." : "Kabir is waiting for you."}</p>
    </section>
  );
}
