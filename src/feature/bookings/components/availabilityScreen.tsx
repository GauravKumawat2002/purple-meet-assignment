"use client";

import { useRouter } from "next/navigation";
import { lazy, Suspense, useEffect, useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import {
	availabilitySchema,
	timezones,
} from "@/feature/bookings/schemas/booking.schema";
import type {
	AvailabilityResponse,
	AvailabilitySettings,
} from "@/types/api.types";
import {
	defaultRules,
	ruleOptions,
	type SettingsTab,
} from "../data/availability.data";
import {
	useAvailabilityQuery,
	useBookingsQuery,
	useSaveAvailabilityMutation,
} from "../queries/bookings.queries";
import { parseDateKey } from "../utils/parseDateKey.utils";
import { BookingLinkPill } from "./bookingLinkPill";
import { DashboardShell } from "./dashboardShell";
import { AvailabilityScreenSkeleton } from "./skeletons/availabilityScreen.skeleton";
import { UnavailableDateFormSkeleton } from "./skeletons/unavailableDateForm.skeleton";
import { WeeklyHours } from "./weeklyHours";

const UnavailableDateForm = lazy(() =>
	import("./unavailableDateForm").then(({ UnavailableDateForm }) => ({ default: UnavailableDateForm })),
);

type Destination = "back" | SettingsTab | { lobbyId: string };
type Draft = { settings: AvailabilitySettings; base: AvailabilityResponse };

/** Manages weekly hours, blackout dates, booking rules and sample call pricing. */
export function AvailabilityScreen() {
	const router = useRouter();
	const loaded = useAvailabilityQuery();
	const calls = useBookingsQuery();
	const mutation = useSaveAvailabilityMutation();
	const [editing, setEditing] = useState<Draft | null>(null);
	const [tab, setTab] = useState<SettingsTab>("availability");
	const [unsaved, setUnsaved] = useState<Destination | null>(null);
	const leaving = unsaved === "back" || typeof unsaved === "object" && unsaved !== null;
	const [dateForm, setDateForm] = useState(false);
	const [toast, setToast] = useState("");
	const [error, setError] = useState("");
	const saving = mutation.isPending;
	const draft = editing?.settings ?? loaded.data?.settings;
	const dirty = Boolean(
		editing &&
		JSON.stringify(editing.settings) !==
			JSON.stringify(editing.base.settings),
	);
	const changedHours = editing && JSON.stringify(editing.settings.hours) !== JSON.stringify(editing.base.settings.hours);

	useEffect(() => {
		if (!toast) return;
		const timeout = window.setTimeout(() => setToast(""), 6_000);
		return () => window.clearTimeout(timeout);
	}, [toast]);

	useEffect(() => {
		if (!dirty) return;
		/** Enables the native confirmation when a dirty settings page is reloaded or closed. */
		function warnBeforeLeave(event: BeforeUnloadEvent) {
			event.preventDefault();
		}
		window.addEventListener("beforeunload", warnBeforeLeave);
		return () =>
			window.removeEventListener("beforeunload", warnBeforeLeave);
	}, [dirty]);

	/** Captures the revision at which the creator began editing. */
	function setDraft(settings: AvailabilitySettings) {
		if (loaded.data) {
			const base = loaded.data;
			setEditing((previous) => ({
				settings,
				base: previous?.base ?? base,
			}));
		}
	}

	/** Leaves the current tab or returns to bookings. */
	function go(destination: Destination) {
		setUnsaved(null);
		if (destination === "back") router.push("/bookings");
		else if (typeof destination === "object")
			router.push("/bookings?lobby=" + encodeURIComponent(destination.lobbyId));
		else setTab(destination);
	}

	/** Opens a confirmation if the current draft would otherwise be lost. */
	function requestNavigation(destination: Destination) {
		if (destination === tab || saving) return;
		if (dirty) setUnsaved(destination);
		else go(destination);
	}

	/** Checks the draft, persists it and optionally continues to the requested destination. */
	async function save(destination?: Destination) {
		if (saving || !editing) return;
		const validated = availabilitySchema.safeParse(editing.settings);
		if (!validated.success) {
			const issue = validated.error.issues[0];
			setError(issue.message);
			setTab(issue.path[0] === "pricing" ? "pricing" : "availability");
			setUnsaved(null);
			return;
		}
		setError("");
		setToast("");
		try {
			await mutation.mutateAsync({
				settings: validated.data,
				revision: editing.base.revision,
			});
			setEditing(null);
			setToast(
				tab === "pricing"
					? "Pricing saved"
					: "Availability saved · Your booked calls stay as they are",
			);
			if (destination) go(destination);
		} catch (failure) {
			setUnsaved(null);
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t save availability.",
			);
		}
	}

	if (!draft && loaded.isPending)
		return (
			<DashboardShell suppressCallNotice>
				<AvailabilityScreenSkeleton contentOnly />
			</DashboardShell>
		);

	if (!draft)
		return (
			<DashboardShell>
				<h1 className="text-2xl">Availability</h1>
				<p role="alert" className="mt-4 text-sm text-muted">
					Couldn’t load availability.
				</p>
				<button className="button mt-3" onClick={() => void loaded.refetch()}>
					Retry
				</button>
			</DashboardShell>
		);

	return (
		<DashboardShell
			noticeAboveFooter
			suppressCallNotice={Boolean(unsaved || dateForm)}
			onOpenLobby={(lobbyId) => requestNavigation({ lobbyId })}
		>
			<button
				className="mb-[18px] flex items-center gap-1.5 text-[13px] leading-5 text-muted hover:text-ink"
				onClick={() => requestNavigation("back")}
			>
				<DesignIcon name="back" size={17} />
				Bookings
			</button>
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl leading-tight">
						{tab === "pricing" ? "Pricing" : "Availability"}
					</h1>
					<p className="mt-2 text-sm text-muted">
						Set when people can book you, and what your calls cost.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-3 xl:order-last">
					<label className="button min-h-[40px] gap-1.5 px-2.5">
						<DesignIcon name="globe" size={16} />
						<select
							aria-label="Timezone"
							disabled={saving}
							className="bg-transparent text-[13px]"
							value={draft.timezone}
							onChange={(event) => {
								const value =
									availabilitySchema.shape.timezone.safeParse(
										event.target.value,
									);
								if (value.success)
									setDraft({
										...draft,
										timezone: value.data,
									});
							}}
						>
							{timezones.map((timezone) => (
								<option key={timezone}>{timezone}</option>
							))}
						</select>
					</label>
					<button
						className={`button button-dark min-h-10 ${saving ? "min-w-[92px]" : "min-w-[146px]"}`}
						disabled={!dirty || saving}
						onClick={() => void save()}
					>
						{saving
							? "Saving…"
							: tab === "pricing"
								? "Save pricing"
								: "Save availability"}
					</button>
				</div>
				<div
					aria-label="Booking settings"
					role="group"
					className="inline-flex h-10 max-w-full gap-1 rounded-[10px] border border-line bg-paper p-1 text-[13px]"
				>
					{(["availability", "pricing"] as const).map((item) => (
						<button
							key={item}
							aria-pressed={item === tab}
							disabled={saving}
							className={
								"grow rounded-[8px] px-4 py-1.5 capitalize " +
								(item === tab ? "bg-ink text-white" : "text-muted")
							}
							onClick={() => requestNavigation(item)}
						>
							{item === "pricing" ? "Pricing" : "Availability"}
						</button>
					))}
				</div>
			</header>
			{error && (
				<div
					role="alert"
					className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
				>
					{error}
					{mutation.isError && (
						<button
							className="ml-3 underline"
							onClick={() => {
								setEditing(null);
								setError("");
								void loaded.refetch();
							}}
						>
							Discard draft and reload
						</button>
					)}
				</div>
			)}
			{tab === "availability" ? (
				<div className="mt-5 grid items-start gap-6 pb-10 xl:grid-cols-[minmax(0,2fr)_minmax(275px,1fr)]">
					<fieldset disabled={saving} className="min-w-0">
						<WeeklyHours
							hours={draft.hours}
							onChange={(hours) => {
								setError("");
								setDraft({ ...draft, hours });
							}}
						/>
					</fieldset>
					<fieldset disabled={saving} className="grid min-w-0 gap-4">
						<section className="panel p-5">
							<h2 className="text-base">Unavailable days</h2>
							<p className="mt-2 text-xs leading-snug text-muted">
								No one can book you on these days. If your AI
								agent is on, it still takes brand calls.
							</p>
							<ul className="my-3 grid gap-2">
								{draft.dates.map(({ id, start, end, note }) => {
									const first = parseDateKey(start);
									const last = parseDateKey(end);
									const month = first.toLocaleDateString(
										"en",
										{ month: "short" },
									);
									const dates =
										first.getMonth() === last.getMonth()
											? first.getDate() +
												(start === end
													? ""
													: "–" + last.getDate())
											: first.getDate() +
												"–" +
												last.toLocaleDateString("en", {
													month: "short",
													day: "numeric",
												});
									return (
										<li
											key={id}
											className="flex items-center gap-3 rounded-[10px] bg-wash p-2.5"
										>
											<div className="grid shrink-0 justify-items-center">
												<span className="text-[10px] uppercase text-subtle">
													{month}
												</span>
												<span className="text-sm">
													{dates}
												</span>
											</div>
											<p className="min-w-0 grow text-sm break-words">
												{note || "Unavailable"}
												<span className="block text-xs text-muted">
													Unavailable all day
												</span>
											</p>
											<button
												type="button"
												aria-label={
													"Remove " +
													(note ||
														month + " " + dates)
												}
												className="text-subtle"
												onClick={() =>
													setDraft({
														...draft,
														dates: draft.dates.filter(
															(range) =>
																range.id !== id,
														),
													})
												}
											>
												×
											</button>
										</li>
									);
								})}
							</ul>
							<button
								className="button min-h-[35px] w-full py-1.5 text-[13px]"
								onClick={() => setDateForm(true)}
							>
								Add unavailable days
							</button>
						</section>
						<section className="panel p-5">
							<h2 className="text-base">Booking rules</h2>
							<p className="mt-2 text-xs text-muted">
								Recommended settings — most creators keep these.
							</p>
							<div className="mt-3 grid gap-3">
								{ruleOptions.map(({ key, label, options }) => (
									<label
										key={key}
										className="flex items-center justify-between gap-2 text-[13px]"
									>
										<span>{label}</span>
										<select
											className="min-w-0 rounded-md bg-wash px-2 py-1.5 text-[13px]"
											value={draft.rules[key]}
											onChange={(event) =>
												setDraft({
													...draft,
													rules: {
														...draft.rules,
														[key]: event.target
															.value,
													},
												})
											}
										>
											{options.map((option) => (
												<option key={option}>
													{option}
												</option>
											))}
										</select>
									</label>
								))}
							</div>
							<button
								className="mt-4 text-xs text-label hover:underline"
								onClick={() =>
									setDraft({ ...draft, rules: defaultRules })
								}
							>
								Reset to recommended
							</button>
						</section>
						<section className="panel p-5">
							<h2 className="text-base">Barter collaborations</h2>
							<p className="mt-2 text-xs text-muted">
								Whether brands can offer you a product-exchange
								deal instead of a paid one — based on your
								Instagram follower count.
							</p>
							<p className="mt-3 text-[13px]">
								● &nbsp;Available to you — under 10,000
								Instagram followers
							</p>
							<p className="mt-2 text-xs text-muted">
								AI never takes a barter call, even if your AI
								agent is on. You’ll handle those yourself.
							</p>
						</section>
					</fieldset>
				</div>
			) : (
				<section className="panel mt-5 max-w-[720px] p-6">
					<h2 className="text-lg">Call prices</h2>
					<p className="mt-1 mb-5 text-sm text-muted">
						Set the price fans pay to book a call.
					</p>
					<div className="grid gap-5 sm:grid-cols-2">
						{(
							[
								["video", "Video call · 30 min"],
								["voice", "Voice call · 15 min"],
							] as const
						).map(([key, label]) => (
							<label key={key} className="grid gap-2 text-sm">
								{label}
								<span className="flex items-center gap-2">
									<span>₹</span>
									<input
										className="field"
										disabled={saving}
										type="number"
										step="1"
										min="0"
										value={draft.pricing[key]}
										onChange={(event) =>
											setDraft({
												...draft,
												pricing: {
													...draft.pricing,
													[key]: Number(
														event.target.value,
													),
												},
											})
										}
									/>
								</span>
							</label>
						))}
					</div>
				</section>
			)}
			<BookingLinkPill compact />
			{dateForm && (
				<Suspense fallback={<UnavailableDateFormSkeleton onClose={() => setDateForm(false)} />}>
					<UnavailableDateForm
						ranges={draft.dates}
						bookings={calls.data ?? []}
						timezone={draft.timezone}
						onClose={() => setDateForm(false)}
						onAdd={(range) => {
							setDraft({ ...draft, dates: [...draft.dates, range] });
							setDateForm(false);
						}}
					/>
				</Suspense>
			)}
			{unsaved && (
				<SurfaceDialog
					titleId="unsaved-title"
					maxWidth={440}
					onClose={() => {
						if (!saving) setUnsaved(null);
					}}
				>
					<div className="grid gap-3.5 p-6">
						<h2 id="unsaved-title" className="text-lg leading-[23px]">
							Save changes to {tab}?
						</h2>
						<p className="min-h-[42px] text-sm leading-[21px] text-muted">
							{changedHours ? "You changed your weekly hours. " : "You changed your settings. "}
							{leaving
								? "If you leave now, these changes won’t be saved."
								: "Save your changes before you switch to " +
									(unsaved === "pricing"
										? "Pricing"
										: "Availability") +
									", or they’ll be lost."}
						</p>
						<div className="grid grid-cols-2 items-start gap-2.5">
							<button
								className="button min-h-[42px]"
								disabled={saving}
								onClick={() => {
									setEditing(null);
									setError("");
									go(unsaved);
								}}
							>
								Discard
							</button>
							<button
								className="button button-dark min-h-10"
								disabled={saving}
								onClick={() => void save(unsaved)}
							>
								{saving
									? "Saving…"
									: leaving
										? "Save and leave"
										: "Save " + tab}
							</button>
						</div>
						<button
							type="button"
							className="text-center text-xs leading-[17px] text-muted hover:text-ink"
							disabled={saving}
							onClick={() => setUnsaved(null)}
						>
							{leaving ? "Keep editing" : tab === "availability" ? "Stay on Availability" : "Stay on Pricing"}
						</button>
					</div>
				</SurfaceDialog>
			)}
			{toast && (
				<div
					role="status"
					className={`group fixed bottom-20 left-[50vw] z-20 flex min-h-[41px] w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-lg bg-[#248653] px-4 py-2 text-[13px] leading-[17px] text-white shadow-lg sm:bottom-8 ${toast === "Pricing saved" ? "" : "sm:w-[382px]"}`}
				>
					<span aria-hidden="true" className="grid size-4 shrink-0 place-items-center font-bold">✓</span>
					<span className="min-w-0 sm:whitespace-nowrap">{toast}</span>
					<button
						type="button"
						className="grid size-5 shrink-0 place-items-center rounded text-lg sm:absolute sm:left-full sm:ml-2 sm:bg-[#248653] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
						aria-label="Dismiss notification"
						onClick={() => setToast("")}
					>
						×
					</button>
				</div>
			)}
		</DashboardShell>
	);
}
