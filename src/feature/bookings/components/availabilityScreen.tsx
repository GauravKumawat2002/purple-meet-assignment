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
				className="-mt-1 mb-6 flex items-center gap-1.5 text-[13px] leading-[17px] font-medium text-muted hover:text-ink"
				onClick={() => requestNavigation("back")}
			>
				<DesignIcon name="back" size={14} />
				Bookings
			</button>
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl leading-[31px] font-semibold">
						{tab === "pricing" ? "Pricing" : unsaved || dateForm ? "Availability & pricing" : "Availability"}
					</h1>
					<p className="mt-1.5 text-sm leading-[18px] text-muted">
						Set when people can book you, and what your calls cost.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-3 xl:order-last">
					<label className="button min-h-[39px] max-w-full gap-2 px-3.5 text-label sm:w-[180px]">
						<DesignIcon name="globe" size={14} />
						<select
							aria-label="Timezone"
							disabled={saving}
							className="min-w-0 grow bg-transparent text-[13px] font-medium"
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
						className={`button button-dark min-h-10 font-semibold ${saving ? "min-w-[92px] disabled:bg-label disabled:text-white" : "min-w-[146px] disabled:bg-[#eceae7] disabled:text-[#a09fa8]"}`}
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
					className={`inline-flex max-w-full gap-1 rounded-[10px] border border-line bg-paper p-1 text-[13px] font-semibold ${unsaved || dateForm ? "order-last mt-2 basis-full xl:order-last xl:mr-[calc(100%-253px)] xl:h-[46px] xl:text-sm" : "h-10"}`}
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
				<div className="mt-6 grid items-start gap-6 pb-10 xl:grid-cols-[minmax(0,716fr)_minmax(300px,360fr)]">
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
							<h2 className="text-[15px] leading-5 font-semibold">Unavailable days</h2>
							<p className="mt-3 text-xs leading-4 text-muted">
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
											className="flex items-center gap-3 rounded-[10px] bg-[#f3f2f0] px-3 py-2.5"
										>
											<div className="grid min-w-11 shrink-0 justify-items-center">
												<span className="text-[10px] leading-[13px] font-semibold uppercase text-subtle">
													{month}
												</span>
												<span className="text-[15px] leading-5 font-semibold">
													{dates}
												</span>
											</div>
											<p className="min-w-0 grow text-[13px] leading-[17px] font-semibold break-words">
												{note || "Unavailable"}
												<span className="mt-0.5 block text-xs font-normal text-muted">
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
								className="button min-h-[35px] w-full py-1.5 text-[13px] font-semibold"
								onClick={() => setDateForm(true)}
							>
								Add unavailable days
							</button>
						</section>
						<section className="panel p-5">
							<h2 className="text-[15px] leading-5 font-semibold">Booking rules</h2>
							<p className="mt-3.5 text-xs text-muted">
								Recommended settings — most creators keep these.
							</p>
							<div className="mt-3.5 grid gap-3.5">
								{ruleOptions.map(({ key, label, options }) => (
									<label
										key={key}
										className="flex min-h-[31px] items-center justify-between gap-2 text-[13px] font-medium text-label"
									>
										<span>{label}</span>
										<select
											className="h-[31px] min-w-0 rounded-lg bg-[#f3f2f0] px-2 text-[13px] font-medium text-ink"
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
								className="mt-3.5 block text-xs font-semibold text-label hover:underline"
								onClick={() =>
									setDraft({ ...draft, rules: defaultRules })
								}
							>
								Reset to recommended
							</button>
						</section>
						<section className="panel p-5">
							<h2 className="text-[15px] leading-5 font-semibold">Barter collaborations</h2>
							<p className="mt-2.5 text-xs text-muted">
								Whether brands can offer you a product-exchange
								deal instead of a paid one — based on your
								Instagram follower count.
							</p>
							<p className="mt-2.5 text-[13px] leading-[17px] font-semibold">
								● &nbsp;Available under 10,000 Instagram followers
							</p>
							<p className="mt-2.5 text-xs text-muted">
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
						<h2 id="unsaved-title" className="text-lg leading-[23px] font-semibold">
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
						<div className="grid grid-cols-2 items-start gap-2.5 font-semibold">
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
							className="text-center text-[13px] leading-[17px] font-semibold text-label hover:text-ink"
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
					className={`group fixed bottom-20 left-[50vw] z-20 flex min-h-[41px] w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl bg-[#2e9260] px-4 py-2 text-[13px] leading-[17px] font-medium text-white shadow-lg sm:bottom-8 ${toast === "Pricing saved" ? "" : "sm:w-[382px]"}`}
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
