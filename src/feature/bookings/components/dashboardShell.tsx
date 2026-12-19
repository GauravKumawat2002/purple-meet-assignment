"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { DesignIcon } from "@/components/designIcon";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { useAuthSessionQuery, useCreatorProfileQuery, useSignOutMutation } from "@/feature/auth/queries/auth.queries";
import { DashboardAccountSkeleton, DashboardWebsiteLinkSkeleton } from "./skeletons/dashboardShell.skeleton";
import { UpcomingCallNotice } from "./upcomingCallNotice";

type Props = {
  active?: "Home" | "Bookings";
  children: ReactNode;
  suppressCallNotice?: boolean;
  noticeAboveFooter?: boolean;
  onOpenLobby?: (bookingId: string) => void;
};

const navigation: { title: string; items: { label: string; icon: string; href?: string; count?: number }[] }[] = [
  { title: "Overview", items: [{ label: "Home", icon: "home", href: "/dashboard" }, { label: "Bookings", icon: "calendar", href: "/bookings" }, { label: "Messages", icon: "messages" }, { label: "Analytics", icon: "analytics" }] },
  { title: "Main", items: [{ label: "Brands & Work", icon: "handshake", href: "/bookings?tab=brands" }, { label: "DM Automation", icon: "lightning" }, { label: "Scheduling Posts", icon: "images" }] },
  { title: "More", items: [{ label: "Wallet & Earnings", icon: "wallet" }, { label: "Learn & Earn", icon: "book" }] },
];

/** Provides the bookings dashboard navigation and responsive content area. */
export function DashboardShell({ active = "Bookings", children, suppressCallNotice, noticeAboveFooter, onOpenLobby }: Props) {
  const router = useRouter();
  const session = useAuthSessionQuery();
  const profile = useCreatorProfileQuery();
  const logout = useSignOutMutation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const name = profile.data ? profile.data.firstName + " " + profile.data.lastName : session.data?.user.name ?? "";
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
  const email = session.data?.user.email;
  const displayEmail = email && !email.endsWith("@phone.invalid") ? email : "";
  const loadingIdentity = session.isPending || Boolean(session.data?.user && profile.isPending);

  /** Ends the session before opening the sign-in screen. */
  async function leaveAccount() {
    await logout.mutateAsync();
    router.replace("/auth");
  }

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[266px_minmax(0,1fr)]">
      <div className="flex min-h-[58px] items-center justify-between border-b border-line bg-wash px-4 lg:hidden">
        <Link href="/dashboard" className="inline-flex items-center gap-2"><span className="size-6 rounded-[6px] bg-ink" />Creators.app</Link>
        <button className="button" aria-expanded={menuOpen} aria-controls="dashboard-nav" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "Close menu" : "Menu"}</button>
      </div>
      <aside id="dashboard-nav" className={(menuOpen ? "flex" : "hidden") + " min-h-0 min-w-0 flex-col gap-5 border-r border-[#f0eeeb] bg-[#f5f6f9] pr-5 pl-[21px] pt-[25px] pb-[25px] lg:sticky lg:top-0 lg:flex lg:h-[min(100dvh,1024px)] lg:overflow-y-auto"}>
        <Link href="/dashboard" className="hidden items-center gap-2 text-base font-semibold text-label lg:flex"><span className="size-6 rounded-[6px] bg-ink" /> Creators.app</Link>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 pt-1">
          <p className="eyebrow text-xs tracking-normal">Your website</p>
          {loadingIdentity ? <DashboardWebsiteLinkSkeleton /> : (
          <Link href="/website" className="panel flex min-h-14 items-center gap-2.5 rounded-[10px] px-[11px] text-[13px] font-medium text-label" style={{ fontFamily: "Manrope Variable, sans-serif" }}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs font-semibold text-[#ff8a00]">{initials || "C"}</span>
            <span className="min-w-0 grow truncate">{profile.data ? "creators.app/" + profile.data.username : "Preview your website"}</span><DesignIcon name="chevron" className="shrink-0" />
          </Link>
          )}
        </div>
        <nav aria-label="Dashboard" className="grid gap-5 text-label">
          {navigation.map(({ title, items }) => <section key={title}>
            <p className="eyebrow mb-2 px-2.5 pt-1 text-xs tracking-normal">{title}</p>
            <ul className="grid gap-0.5">
              {items.map(({ label, icon, href, count }) => {
                const content = <><DesignIcon name={icon} size={18} /><span>{label}</span>{count && <span className="ml-auto grid size-[18px] place-items-center rounded-full bg-[#e7474d] text-[10px] text-white">{count}</span>}</>;
                const style = "flex min-h-[42px] items-center gap-2 rounded-[8px] px-2.5 text-[16px] " + (label === active ? "min-h-11 border border-line bg-paper font-semibold" : "");
                return <li key={label}>{href ? <Link href={href} aria-current={label === active ? "page" : undefined} className={style + " hover:bg-white"}>{content}</Link> : <span className={style}>{content}</span>}</li>;
              })}
            </ul>
          </section>)}
        </nav>
        <div className="relative mt-auto">
          {accountOpen && name && <div className="panel mb-2 grid gap-2 p-3 text-sm"><Link href="/auth/profile/edit">Edit profile</Link><button type="button" className="text-left" disabled={logout.isPending} onClick={() => void leaveAccount().catch(() => {})}>Sign out</button>{logout.isError && <p role="alert" className="text-xs text-red-600">Couldn’t sign out. Try again.</p>}</div>}
          {loadingIdentity ? <LoadingStatus label="Loading creator account"><DashboardAccountSkeleton /></LoadingStatus> : name ? <button aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)} className="panel flex w-full items-center gap-3 min-h-[63px] rounded-[12px] p-2.5 text-left">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs font-semibold text-[#ff8a00]">{initials}</span>
            <span className="min-w-0 grow"><span className="block truncate text-sm leading-6 font-semibold text-label" style={{ fontFamily: "Manrope Variable, sans-serif" }}>{name}</span><span className="mt-px block truncate text-[11px] leading-4 text-subtle" style={{ fontFamily: "Manrope Variable, sans-serif" }}>{displayEmail}</span></span>
            <span className="grid gap-1"><DesignIcon name="chevron" size={13} className="-rotate-90" /><DesignIcon name="chevron" size={13} className="rotate-90" /></span>
          </button> : <Link href="/auth" className="button w-full">Sign in</Link>}
        </div>
      </aside>
      <main className="min-w-0 px-4 pt-8 pb-12 sm:px-8 xl:pr-[clamp(20px,100%+306px-100vw,40px)] xl:pl-[34px]">{children}</main>
      {!suppressCallNotice && (
        <Suspense fallback={null}>
          <UpcomingCallNotice aboveFooter={noticeAboveFooter} belowHeader={active !== "Home"} onOpenLobby={onOpenLobby} />
        </Suspense>
      )}
    </div>
  );
}
