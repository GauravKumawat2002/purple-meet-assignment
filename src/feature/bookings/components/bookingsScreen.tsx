"use client";

import Link from "next/link";
import { lazy, Suspense, useEffect, useState } from "react";
import { useStore } from "zustand";
import { DesignIcon } from "@/components/designIcon";
import { CallModeIcon } from "./callModeIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { brandCallSchema } from "@/feature/bookings/schemas/booking.schema";
import type { BookingAction } from "@/types/api.types";
import type { UpcomingBooking } from "../types/bookings.types";
import { useBookingClock } from "../hooks/useBookingClock.hook";
import { bookingWindow } from "../utils/bookingWindow.utils";
import {
	useBookingMutations,
	useBookingsQuery,
} from "../queries/bookings.queries";
import { createBookingsStore } from "../store/bookings.store";
import {
	bookingRequestView,
	type PendingBookingView,
} from "../utils/bookingRequestView.utils";
import { upcomingBookingView } from "../utils/upcomingBookingView.utils";
import { BookingLinkPill } from "./bookingLinkPill";
import { BookingDecisionSummary } from "./bookingDecisionSummary";
import { BookingRequestCard } from "./bookingRequestCard";
import { BookingStats } from "./bookingStats";
import { DashboardShell } from "./dashboardShell";
import { NextCallCard } from "./nextCallCard";
import { PersonAvatar } from "./personAvatar";
import { BookingsScreenSkeleton } from "./skeletons/bookingsScreen.skeleton";
import { DeclineRequestFormSkeleton } from "./skeletons/declineRequestForm.skeleton";
import { RequestDetailsSkeleton } from "./skeletons/requestDetails.skeleton";

const DeclineRequestForm = lazy(() =>
	import("./declineRequestForm").then(({ DeclineRequestForm }) => ({
		default: DeclineRequestForm,
	})),
);
const RequestDetails = lazy(() =>
	import("./requestDetails").then(({ RequestDetails }) => ({
		default: RequestDetails,
	})),
);

type Tab = "fans" | "brands";
type Dialog =
	| { kind: "details" | "decline"; request: PendingBookingView }
	| { kind: "booking" | "lobby" | "cancel"; booking: UpcomingBooking }
	| { kind: "past" | "cancelAll" | "schedule" };

/** Implements the booking request list, upcoming calls and related review states. */
export function BookingsScreen({
	initialTab,
	initialLobby,
}: {
	initialTab: Tab;
	initialLobby?: string;
}) {
	const [tab, setTab] = useState<Tab>(initialTab);
	const records = useBookingsQuery();
	const mutations = useBookingMutations();
	const now = useBookingClock();
	const [dialog, setDialog] = useState<Dialog | null>(null);
	const [ui] = useState(createBookingsStore);
	const { menu, setMenu } = useStore(ui);
	const [toast, setToast] = useState<{
		text: string;
		undo?: { id: string; revision: number };
	} | null>(null);
	const [error, setError] = useState("");
	const [joined, setJoined] = useState(false);

	useEffect(() => {
		const task = window.setTimeout(() => setTab(initialTab), 0);
		return () => window.clearTimeout(task);
	}, [initialTab]);

	const all = records.data ?? [];
	const pendingRecords = all.filter(
		(item) =>
			item.status === "pending" &&
			item.expiresAt &&
			Date.parse(item.expiresAt) > now,
	);
	const pending = pendingRecords
		.filter(
			(item) => item.category === (tab === "brands" ? "brand" : "fan"),
		)
		.map((item) =>
			bookingRequestView(
				item,
				now,
				pendingRecords.filter(
					(other) =>
						other.id !== item.id &&
						other.startsAt < item.endsAt &&
						other.endsAt > item.startsAt,
				).length,
			),
		);
	const upcoming = all
		.filter(
			(item) =>
				item.status === "accepted" && Date.parse(item.endsAt) > now,
		)
		.sort((a, b) => a.startsAt.localeCompare(b.startsAt))
		.map((item) => upcomingBookingView(item, now));
	const past = all
		.filter(
			(item) =>
				item.status === "accepted" && Date.parse(item.endsAt) <= now,
		)
		.map((item) => upcomingBookingView(item, now));
	const showsRequestControls =
		tab === "brands" ||
		dialog?.kind === "details" ||
		dialog?.kind === "decline";
	const [statsCollapsed, setStatsCollapsed] = useState(false);
	const reviewRequest = dialog?.kind === "details" || dialog?.kind === "decline";
	const showsStats = !reviewRequest && !statsCollapsed;
	const next = upcoming[0];
	const nextRecord = next && all.find((item) => item.id === next.id);
	const nextStartsAt = nextRecord ? Date.parse(nextRecord.startsAt) : 0;
	const minutesToNext = nextRecord
		? Math.ceil((nextStartsAt - now) / 60_000)
		: 0;
	const nextWindow = nextRecord && bookingWindow(nextRecord, now);
	const nextStage = nextWindow === "live" || nextWindow === "soon" ? nextWindow : "upcoming";
	const countdown =
		minutesToNext > 60
			? Math.floor(minutesToNext / 60) + "h " + (minutesToNext % 60) + "m"
			: minutesToNext + " min";
	const showAutoLobby = Boolean(initialLobby && initialLobby === next?.id && nextStage !== "upcoming");
	const [closedAutoLobby, closeAutoLobby] = useState(false);

	/** Dismisses the current booking dialog and its transient validation messages. */
	function closeDialog() {
		setDialog(null);
		closeAutoLobby(true);
		setError("");
	}

	/** Resolves the selected request and exposes a reversible decline notice. */
	async function decide(request: PendingBookingView, action: BookingAction) {
		try {
			const result = await mutations.change.mutateAsync({
				id: request.id,
				action,
			});
			closeDialog();
			const name = request.name.split(" ")[0];
			setToast(
				action.action === "accept"
					? {
							text:
								"Request accepted · " +
								name +
								" added to Upcoming",
						}
					: {
							text: "Request declined · " + name,
							undo: { id: result.id, revision: result.revision },
						},
			);
		} catch (failure) {
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t update the booking.",
			);
		}
	}

	/** Returns the declined request to the pending list. */
	async function undo({ id, revision }: { id: string; revision: number }) {
		try {
			await mutations.change.mutateAsync({
				id,
				action: { action: "undo-decline", revision },
			});
			setToast(null);
		} catch (failure) {
			setToast({
				text:
					failure instanceof Error
						? failure.message
						: "Couldn’t undo the decline.",
			});
		}
	}

	/** Cancels only the confirmed call selected from its row menu. */
	async function cancelCall(booking: UpcomingBooking) {
		setError("");
		try {
			await mutations.change.mutateAsync({
				id: booking.id,
				action: { action: "cancel", revision: booking.revision },
			});
			closeDialog();
			setToast({ text: "Call canceled · " + booking.name });
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : "Couldn’t cancel the call.");
		}
	}

	/** Opens a fresh preview lobby for a call inside its join window. */
	function openLobby(booking: UpcomingBooking) {
		setJoined(false);
		setDialog({ kind: "lobby", booking });
	}
	const activeDialog =
		dialog ??
		(showAutoLobby && !closedAutoLobby && next
			? { kind: "lobby" as const, booking: next }
			: null);

	if (records.isPending)
		return (
			<DashboardShell suppressCallNotice>
				<BookingsScreenSkeleton contentOnly showBrandControls={tab === "brands"} />
			</DashboardShell>
		);

	return (
		<DashboardShell
			suppressCallNotice={Boolean(activeDialog)}
			onOpenLobby={(id) => {
				if (next?.id === id && nextStage !== "upcoming") openLobby(next);
			}}
		>
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl leading-[31px] font-semibold">Bookings</h1>
					<p className="mt-1.5 text-sm leading-[18px] text-muted">
						Manage 1:1 call requests from fans and brands, and your
						upcoming calls.
					</p>
				</div>
				<div className="flex flex-wrap gap-3 font-semibold">
					<Link
						href="/bookings/availability"
						className="button min-h-[42px] sm:min-w-[255px]"
					>
						<DesignIcon name="calendar" size={18} />
						Manage availability &amp; Pricing
					</Link>
					{showsRequestControls && (
						<button
							className="button button-dark min-h-10 sm:min-w-[205px]"
							onClick={() => {
								setError("");
								setDialog({ kind: "schedule" });
							}}
						>
							<DesignIcon
								name="handshake"
								className="brightness-0 invert"
							/>
							Schedule a brand call
						</button>
					)}
				</div>
			</header>
			{showsStats && <BookingStats bookings={all} now={now} compact={Boolean(toast?.undo)} />}
			{records.isError && (
				<p role="alert" className="mt-4 text-sm text-red-600">
					Couldn’t load bookings.{" "}
					<button
						className="underline"
						onClick={() => void records.refetch()}
					>
						Retry
					</button>
				</p>
			)}
			{error && !activeDialog && (
				<p role="alert" className="mt-4 text-sm text-red-600">
					{error}
				</p>
			)}
			<div className={`grid items-start gap-6 xl:grid-cols-[minmax(0,736fr)_minmax(275px,340fr)] ${toast?.undo || dialog?.kind === "details" ? "mt-6" : "mt-8"}`}>
				<div className="min-w-0">
					<div
						className={`flex flex-wrap items-center justify-between gap-3 ${toast?.undo || !showsStats ? "mb-5" : "mb-6"}`}
					>
						<div
							aria-label="Booking types"
							className={!reviewRequest ? "inline-flex gap-4 text-[13px] leading-[17px]" : "inline-flex h-11 w-[166px] gap-1 rounded-[10px] border border-line p-1 text-[13px] font-semibold"}
						>
							{(["brands", "fans"] as const).map((type) => (
								<button
									key={type}
									onClick={() => setTab(type)}
									aria-pressed={tab === type}
									className={
										"relative capitalize after:absolute after:-inset-y-2 after:inset-x-0 " +
										(!reviewRequest
											? tab === type ? "font-semibold text-ink underline underline-offset-4" : "text-muted"
											: "grow rounded-lg " + (tab === type ? "bg-ink text-white" : "text-muted"))
									}
								>
									{type === "brands" ? "Brands" : "Fans"}
								</button>
							))}
							{!reviewRequest && (
								<button
									type="button"
									aria-expanded={showsStats}
									aria-label={statsCollapsed ? "Show booking statistics" : "Hide booking statistics"}
									title={statsCollapsed ? "Show booking statistics" : "Hide booking statistics"}
									className="relative grid w-5 place-items-center rounded hover:bg-wash after:absolute after:-inset-1"
									onClick={() => setStatsCollapsed(!statsCollapsed)}
								>
									<DesignIcon name="chevron" size={12} className={statsCollapsed ? "rotate-90" : "-rotate-90"} />
								</button>
							)}
						</div>
						<button
							onClick={() => setDialog({ kind: "past" })}
							className={`inline-flex items-center gap-2 font-medium text-label ${toast?.undo || !showsStats || nextStage !== "upcoming" ? "text-[13px] leading-[17px]" : "text-sm leading-[18px]"}`}
						>
							Past calls <DesignIcon name="chevron" />
						</button>
					</div>
					<section
						aria-labelledby="needs-response"
						className="grid gap-3"
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2
								id="needs-response"
								className="eyebrow flex min-h-[18px] items-center gap-2 font-semibold text-muted"
							>
								Needs your response{" "}
								<span className="rounded-full bg-wash px-2 text-[11px] leading-[18px] text-ink">
									{pending.length}
								</span>
							</h2>
							<p className="text-xs leading-4 text-subtle">
								Unanswered requests expire after 48h, or 2h
								before the call
							</p>
						</div>
						{pending.map((request) => (
							<BookingRequestCard
								key={request.id}
								request={request}
								showMessage={Boolean(toast?.undo) || reviewRequest}
								pending={mutations.change.isPending}
								onDetails={() => {
									setError("");
									setDialog({ kind: "details", request });
								}}
								onDecline={() => {
									setError("");
									setDialog({ kind: "decline", request });
								}}
								onAccept={() => {
									if (!mutations.change.isPending)
										void decide(request, {
											action: "accept",
											revision: request.revision,
										});
								}}
							/>
						))}
						{!records.isError && !pending.length && (
							<p className="panel p-5 text-sm text-muted">
								You’re all caught up.
							</p>
						)}
					</section>

					<section aria-labelledby="upcoming" className={toast?.undo || !showsStats ? "mt-5" : "mt-6"}>
						<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
							<h2 id="upcoming" className="eyebrow flex min-h-[18px] items-center gap-2 font-semibold text-muted">
								Upcoming <span className="rounded-full bg-wash px-2 text-[11px] text-ink">{upcoming.length}</span>
							</h2>
							{upcoming.length > (nextStage === "live" ? 1 : 0) && (
								<button
									type="button"
									className="relative text-xs leading-[18px] font-medium text-muted hover:text-red-700 hover:underline after:absolute after:-inset-y-1 after:inset-x-0"
									onClick={() => {
										setError("");
										setDialog({ kind: "cancelAll" });
									}}
								>
									Cancel all upcoming calls
								</button>
							)}
						</div>
						<div className="panel divide-y divide-line">
							{upcoming.map((item) => (
								<article
									key={item.id}
									className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5"
								>
									<div
										className={
											"grid h-[54px] w-[54px] shrink-0 place-content-center rounded-[10px] text-center font-semibold " +
											(item.id === next?.id
												? "bg-ink text-white"
												: "bg-wash")
										}
									>
										<span className="text-[10px] tracking-[.08em] uppercase opacity-65">
											{item.day}
										</span>
										<span className="text-lg leading-tight">
											{item.date}
										</span>
									</div>
									<PersonAvatar
										name={item.name}
										photo={item.photo}
										size={26}
									/>
									<div className="min-w-[125px] max-w-full grow wrap-anywhere">
										<h3 className="text-sm leading-[18px] font-semibold">{item.name}</h3>
										<p className="mt-1 flex items-center gap-2 text-[13px] leading-[17px] text-muted">
											<CallModeIcon mode={item.mode} />{item.time}
										</p>
									</div>
									<div className="ml-auto flex items-center gap-3">
										{item.id === next?.id &&
										nextStage === "upcoming" ? (
											<span className="flex items-center gap-1 text-xs text-muted">
												<DesignIcon
													name="clock"
													size={14}
												/>
												Starts in {countdown}
											</span>
										) : item.id === next?.id ? (
											<>
											<span className={"rounded-full px-2 py-1 text-xs " + (nextStage === "live" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800")}>
												{nextStage === "live" ? "Live" : "Starts in " + countdown}
											</span>
											<button
												className={"button min-h-[33px] px-3.5 py-1 text-[13px] font-semibold " + (nextStage === "live" ? "button-danger" : "button-dark")}
												onClick={() => openLobby(item)}
											>
												<CallModeIcon mode={item.mode} size={14} />
												{nextStage === "live"
													? "Join now"
													: "Join"}
											</button>
											</>
										) : (
											<button
												className="button min-h-[35px] px-3.5 py-1 text-[13px] font-semibold"
												onClick={() =>
													setDialog({
														kind: "booking",
														booking: item,
													})
												}
											>
												Details
											</button>
										)}
										<div
											className="relative"
											onBlur={(event) => {
												if (menu === item.id && !event.currentTarget.contains(event.relatedTarget)) setMenu("");
											}}
											onKeyDown={(event) => {
												if (menu !== item.id || event.key !== "Escape") return;
												event.preventDefault();
												setMenu("");
												event.currentTarget.querySelector("button")?.focus();
											}}
										>
											<button
												type="button"
												className="grid size-[34px] place-items-center rounded-lg font-bold text-label hover:bg-wash"
												aria-label={
													"More options for " +
													item.name
												}
												aria-expanded={menu === item.id}
												onClick={() =>
													setMenu(
														menu === item.id
															? ""
															: item.id,
													)
												}
											>
												⋯
											</button>
											{menu === item.id && (
												<div className="absolute top-full right-0 z-10 grid w-[200px] rounded-[10px] bg-[#e5484d] p-[7px] shadow-lg">
													<button
														type="button"
														className="min-h-[35px] rounded-md px-[15px] text-left text-[13px] font-semibold text-white hover:bg-red-700 disabled:opacity-60"
														disabled={item.id === next?.id && nextStage === "live"}
														onClick={() => {
															setMenu("");
															setError("");
															setDialog({ kind: "cancel", booking: item });
														}}
													>
														Cancel call
													</button>
												</div>
											)}
										</div>
									</div>
								</article>
							))}
							{!upcoming.length && (
								<p className="p-5 text-sm text-muted">
									No upcoming calls.
								</p>
							)}
						</div>
					</section>
				</div>
				<aside className="grid gap-4">
					{(toast?.undo || dialog?.kind === "details") && <BookingDecisionSummary bookings={all} pending={pendingRecords} now={now} />}
					{next && (
						<NextCallCard
							call={next}
							stage={nextStage}
							countdown={countdown}
							lobbyOpensAt={new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(nextStartsAt - 10 * 60_000)}
							minutesSinceStart={Math.max(0, Math.floor((now - nextStartsAt) / 60_000))}
							onJoin={() => openLobby(next)}
						/>
					)}
					{tab === "brands" ? <BookingLinkPill /> : (
						<button type="button" className="panel flex min-h-[60px] items-center gap-2 px-4 py-3 text-left text-[13px] leading-[17px] font-medium hover:bg-wash" onClick={() => setTab("brands")}>
							<DesignIcon name="sparkle" size={20} />
							<span className="grow">AI agent is off. Manage brand calls yourself.</span>
							<span className="shrink-0 text-[13px] font-semibold">View all</span>
							<DesignIcon name="chevron" size={14} />
						</button>
					)}
				</aside>
			</div>

			{activeDialog?.kind === "details" && (
				<Suspense fallback={<RequestDetailsSkeleton onClose={closeDialog} />}>
					<RequestDetails
						request={activeDialog.request}
						error={error}
						pending={mutations.change.isPending}
						onClose={closeDialog}
						onDecline={() => {
							setError("");
							setDialog({
								kind: "decline",
								request: activeDialog.request,
							});
						}}
						onAccept={() =>
							void decide(activeDialog.request, {
								action: "accept",
								revision: activeDialog.request.revision,
							})
						}
					/>
				</Suspense>
			)}
			{activeDialog?.kind === "decline" && (
				<Suspense fallback={<DeclineRequestFormSkeleton onClose={closeDialog} />}>
					<DeclineRequestForm
						request={activeDialog.request}
						error={error}
						pending={mutations.change.isPending}
						onClose={closeDialog}
						onDecline={(reason, message, shareLink) =>
							void decide(activeDialog.request, {
								action: "decline",
								revision: activeDialog.request.revision,
								reason,
								message,
								shareLink,
							})
						}
					/>
				</Suspense>
			)}
			{activeDialog &&
				activeDialog.kind !== "details" &&
				activeDialog.kind !== "decline" && (
					<SurfaceDialog
						titleId="booking-dialog-title"
						onClose={closeDialog}
					>
						<div className="grid gap-4 p-6 sm:p-7">
							{activeDialog.kind === "past" && (
								<>
									<h2
										id="booking-dialog-title"
										className="text-xl"
									>
										Past calls
									</h2>
									{past.length ? (
										<ul className="grid gap-2 text-sm">
											{past.map((item) => (
												<li key={item.id}>
													{item.name} · {item.day}{" "}
													{item.date} · {item.time}
												</li>
											))}
										</ul>
									) : (
										<p className="text-sm text-muted">
											There are no past calls yet.
										</p>
									)}
								</>
							)}
							{activeDialog.kind === "cancel" && (
								<>
									<h2 id="booking-dialog-title" className="text-xl">
										Cancel the call with {activeDialog.booking.name}?
									</h2>
									<p className="text-sm text-muted">
										{activeDialog.booking.day} {activeDialog.booking.date} · {activeDialog.booking.time}
									</p>
									<div className="flex flex-wrap justify-end gap-2">
										<button type="button" className="button" disabled={mutations.change.isPending} onClick={closeDialog}>
											Keep call
										</button>
										<button
											type="button"
											className="button button-danger"
											disabled={mutations.change.isPending}
											onClick={() => void cancelCall(activeDialog.booking)}
										>
											{mutations.change.isPending ? "Canceling…" : "Cancel call"}
										</button>
									</div>
								</>
							)}
							{activeDialog.kind === "cancelAll" && (
								<>
									<h2
										id="booking-dialog-title"
										className="text-xl"
									>
										Cancel all upcoming calls?
									</h2>
									<p className="text-sm text-muted">
										This cancels all future confirmed calls
										on your calendar.
									</p>
									<button
										className="button button-danger justify-self-end"
										disabled={
											mutations.cancelUpcoming.isPending
										}
										onClick={() =>
											void mutations.cancelUpcoming
												.mutateAsync()
												.then(({ count }) => {
													closeDialog();
													setToast({
														text:
															count +
															" upcoming calls canceled",
													});
												})
												.catch((failure: Error) =>
													setError(failure.message),
												)
										}
									>
										Cancel all calls
									</button>
								</>
							)}
							{activeDialog.kind === "booking" && (
								<>
									<h2
										id="booking-dialog-title"
										className="text-xl"
									>
										{activeDialog.booking.name}
									</h2>
									<p className="text-sm text-muted">
										{activeDialog.booking.day}{" "}
										{activeDialog.booking.date} ·{" "}
										{activeDialog.booking.time}
									</p>
								</>
							)}
							{activeDialog.kind === "lobby" && (
								<>
									<h2
										id="booking-dialog-title"
										className="text-xl"
									>
										{joined ? "Call preview" : "Call lobby"}
									</h2>
									<p className="text-sm text-muted">
										{activeDialog.booking.name} ·{" "}
										{activeDialog.booking.time}
									</p>
									{!joined && (
										<>
											<label className="flex items-center gap-2 text-sm">
												<input
													type="checkbox"
													defaultChecked
													className="accent-ink"
												/>{" "}
												Microphone
											</label>
											<label className="flex items-center gap-2 text-sm">
												<input
													type="checkbox"
													defaultChecked
													className="accent-ink"
												/>{" "}
												Camera
											</label>
											<button
												className="button button-dark justify-self-end"
												onClick={() => setJoined(true)}
											>
												Open call preview
											</button>
										</>
									)}
								</>
							)}
							{activeDialog.kind === "schedule" && (
								<>
									<h2
										id="booking-dialog-title"
										className="text-xl"
									>
										Schedule a brand call
									</h2>
									<form
										className="grid gap-3"
										onSubmit={(event) => {
											event.preventDefault();
											const input = new FormData(
												event.currentTarget,
											);
											const date = new Date(
												String(input.get("date")),
											);
											const call =
												brandCallSchema.safeParse({
													name: input.get("brand"),
													startsAt: Number.isFinite(
														date.getTime(),
													)
														? date.toISOString()
														: null,
												});
											if (!call.success) {
												setError(
													"Enter a valid brand name and date.",
												);
												return;
											}
											void mutations.create
												.mutateAsync(call.data)
												.then(() => {
													closeDialog();
													setToast({
														text: "Brand call scheduled",
													});
												})
												.catch((failure: Error) =>
													setError(failure.message),
												);
										}}
									>
										<label className="grid gap-1 text-sm">
											Brand
											<input
												required
												className="field"
												name="brand"
												maxLength={100}
											/>
										</label>
										<label className="grid gap-1 text-sm">
											Date and time
											<input
												required
												className="field"
												name="date"
												type="datetime-local"
											/>
										</label>
										<button
											disabled={
												mutations.create.isPending
											}
											className="button button-dark justify-self-end"
										>
											Schedule
										</button>
									</form>
								</>
							)}
							{error && (
								<p
									role="alert"
									className="text-sm text-red-600"
								>
									{error}
								</p>
							)}
							{activeDialog.kind !== "cancel" && <button
								type="button"
								className="button justify-self-end"
								onClick={closeDialog}
							>
								{activeDialog.kind === "cancelAll"
									? "Keep calls"
									: "Close"}
							</button>}
						</div>
					</SurfaceDialog>
				)}

			{toast && (
				<div
					role="status"
					className={toast.undo
						? "group fixed bottom-8 left-[50vw] lg:bottom-[max(32px,calc(100dvh-992px))] z-20 flex min-h-[41px] w-[370px] max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl bg-[#1a9e58] px-4 py-2 text-[13px] font-medium leading-[17px] text-white shadow-xl"
						: "fixed right-4 bottom-4 left-4 z-20 flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-xl sm:right-8 sm:left-auto"}
				>
					{toast.undo && <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center font-bold">✓</span>}
					<span className="grow break-words">{toast.text}</span>
					{toast.undo && (
						<button
							type="button"
							className="font-semibold underline"
							disabled={mutations.change.isPending}
							onClick={() => toast.undo && void undo(toast.undo)}
						>
							Undo
						</button>
					)}
					<button
						type="button"
						aria-label="Dismiss notification"
						className={toast.undo ? "shrink-0 text-lg sm:absolute sm:left-full sm:ml-2 sm:rounded sm:bg-[#248653] sm:px-1.5 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" : "text-xl"}
						onClick={() => setToast(null)}
					>
						×
					</button>
				</div>
			)}
		</DashboardShell>
	);
}
