"use client";

import { useState } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import type { BookingSummary } from "@/types/api.types";
import { type UnavailableRange } from "../data/availability.data";
import { dateKey } from "../utils/dateKey.utils";
import { parseDateKey } from "../utils/parseDateKey.utils";

type Props = {
	ranges: UnavailableRange[];
	bookings: BookingSummary[];
	timezone: string;
	onClose: () => void;
	onAdd: (range: UnavailableRange) => void;
};
const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** Lets creators select unavailable days and review confirmed bookings in the chosen date range. */
export function UnavailableDateForm({
	ranges,
	bookings,
	timezone,
	onClose,
	onAdd,
}: Props) {
	const [month, setMonth] = useState(() => {
		const today = new Date();
		return new Date(today.getFullYear(), today.getMonth(), 1);
	});
	const [start, setStart] = useState("");
	const [end, setEnd] = useState("");
	const [note, setNote] = useState("");
	const [choosingEnd, setChoosingEnd] = useState(false);
	const selectedEnd = end || start;
	const label = month.toLocaleDateString("en", {
		month: "long",
		year: "numeric",
	});
	const leading = (month.getDay() + 6) % 7;
	const days = new Date(
		month.getFullYear(),
		month.getMonth() + 1,
		0,
	).getDate();
	const firstOfMonth = dateKey(month);
	const lastOfMonth = dateKey(new Date(month.getFullYear(), month.getMonth(), days));
	const unavailableThisMonth = ranges.filter((range) => range.start <= lastOfMonth && range.end >= firstOfMonth);
	const timeZone =
		timezone === "Asia/Kolkata (IST)" ? "Asia/Kolkata" : timezone;
	const localeDate = new Intl.DateTimeFormat("sv-SE", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
	const localTime = new Intl.DateTimeFormat("en-IN", {
		timeZone,
		weekday: "short",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});
	const conflicts = bookings
		.filter((item) => {
			const date = localeDate.format(new Date(item.startsAt));
			return (
				item.status === "accepted" &&
				date >= start &&
				date <= selectedEnd
			);
		})
		.map((item) => ({
			id: item.id,
			name: item.name,
			description:
				localTime.format(new Date(item.startsAt)) + " · " + (item.mode === "voice" ? "Voice" : "Video"),
		}));
	const overlaps = ranges.some(
		(range) => start <= range.end && selectedEnd >= range.start,
	);
	const selectedDays = start
		? Math.round(
				(Number(parseDateKey(selectedEnd)) -
					Number(parseDateKey(start))) /
					86_400_000,
			) + 1
		: 0;

	/** Selects the start date or completes and sorts the current date range. */
	function pick(key: string) {
		if (!choosingEnd) {
			setStart(key);
			setEnd("");
			setChoosingEnd(true);
		} else {
			setEnd(key < start ? start : key);
			if (key < start) setStart(key);
			setChoosingEnd(false);
		}
	}

	/** Displays a selected date with its abbreviated weekday and month. */
	function brief(key: string) {
		return parseDateKey(key).toLocaleDateString("en", {
			weekday: "short",
			month: "short",
			day: "numeric",
		});
	}

	return (
		<SurfaceDialog titleId="unavailable-date-title" onClose={onClose} className="unavailable-date-dialog rounded-[18px]">
			<form
				className="grid gap-[18px] p-5 sm:p-7"
				onSubmit={(event) => {
					event.preventDefault();
					if (start && !overlaps)
						onAdd({
							id: crypto.randomUUID(),
							start,
							end: selectedEnd,
							note: note.trim(),
						});
				}}
			>
				<div className="flex justify-between gap-3">
					<div>
						<h2 id="unavailable-date-title" className="text-xl leading-[26px] font-semibold">
							Add unavailable days
						</h2>
						<p className="mt-1 text-[13px] leading-[17px] text-muted">
							Pick the days you’re not available. No one can book
							you on these days.
						</p>
					</div>
					<button
						type="button"
						aria-label="Close"
						className="self-start text-xl text-muted"
						onClick={onClose}
					>
						×
					</button>
				</div>
				<div className="panel min-h-[312px] rounded-xl border-[#e6e3de] p-4">
					<div className="mb-1.5 flex h-[18px] items-center justify-between">
						<button
							type="button"
							className="button button-quiet -mx-2 min-h-8 px-2 py-0 text-lg text-muted"
							aria-label="Previous month"
							onClick={() =>
								setMonth(
									new Date(
										month.getFullYear(),
										month.getMonth() - 1,
										1,
									),
								)
							}
						>
							‹
						</button>
						<h3 className="text-sm font-semibold">{label}</h3>
						<button
							type="button"
							className="button button-quiet -mx-2 min-h-8 px-2 py-0 text-lg text-muted"
							aria-label="Next month"
							onClick={() =>
								setMonth(
									new Date(
										month.getFullYear(),
										month.getMonth() + 1,
										1,
									),
								)
							}
						>
							›
						</button>
					</div>
					<div className="grid grid-cols-7 gap-y-1.5 text-center text-[13px]">
						{weekdays.map((day) => (
							<span key={day} className="text-xs leading-6 text-subtle">
								{day}
							</span>
						))}
						{Array.from({ length: leading }, (_, index) => (
							<span key={"blank-" + index} />
						))}
						{Array.from({ length: days }, (_, index) => {
							const date = new Date(
								month.getFullYear(),
								month.getMonth(),
								index + 1,
							);
							const key = dateKey(date);
							const booked = ranges.some(
								(range) =>
									key >= range.start && key <= range.end,
							);
							const isSelected =
								key >= start && key <= selectedEnd;
							return (
								<button
									key={key}
									type="button"
									aria-label={brief(key)}
									aria-pressed={isSelected}
									disabled={booked}
									onClick={() => pick(key)}
									className={
									"min-h-9 rounded-lg " +
										(isSelected
											? (key === start || key === selectedEnd ? "bg-ink text-white" : "rounded-none bg-[#f3f2f0] text-ink")
											: booked
												? "bg-wash text-subtle line-through"
												: "hover:bg-wash")
									}
								>
									{index + 1}
								</button>
							);
						})}
					</div>
					{unavailableThisMonth.length > 0 && (
						<ul className="mt-1.5 grid gap-1 text-xs leading-[14px] text-muted">
							{unavailableThisMonth.map((range) => (
								<li key={range.id}>
									{brief(range.start)}{range.end !== range.start && " – " + brief(range.end)} already unavailable{range.note && " (" + range.note + ")"}
								</li>
							))}
						</ul>
					)}
				</div>
				{start && (
					<p className="flex min-h-[37px] items-center gap-2 rounded-[10px] bg-[#f3f2f0] px-3 py-2 text-[13px] leading-[17px] font-semibold text-label">
						<DesignIcon name="calendar" size={14} />
						<span>
							{brief(start)}
							{selectedEnd !== start && " – " + brief(selectedEnd)}{" "}
							· {selectedDays} {selectedDays === 1 ? "day" : "days"} unavailable
						</span>
					</p>
				)}
				{overlaps && (
					<p role="alert" className="text-xs text-red-700">
						This range includes days that are already unavailable.
					</p>
				)}
				<label className="grid gap-1.5 text-[13px] leading-4 font-medium text-label">
					Note for yourself (optional)
					<input
						className="field h-10 py-2 text-sm"
						placeholder="Goa shoot"
						maxLength={80}
						value={note}
						onChange={(event) => setNote(event.target.value)}
					/>
				</label>
				{conflicts.length > 0 && (
					<section className="rounded-xl bg-[#fff4e5] px-4 py-3.5 text-[13px] leading-[17px]">
						<h3 className="mb-2.5 flex items-center gap-2 font-semibold text-[#b06810]">
							<DesignIcon name="warning" size={14} />
							{conflicts.length} booked{" "}
							{conflicts.length === 1
								? "call falls"
								: "calls fall"}{" "}
							on these days
						</h3>
						{conflicts.map(({ id, name, description }) => (
							<p className="mb-2.5" key={id}>
								<span className="mr-2 font-semibold">{name}</span><span className="text-xs text-muted">{description}</span>
							</p>
						))}
						<p className="mt-2 leading-[19px] text-[#b06810]">
							These calls stay booked. If you can’t make one,
							cancel it from Upcoming so the guest can book a new time.
						</p>
					</section>
				)}
				<div className="flex justify-end gap-2.5 font-semibold">
					<button type="button" className="button min-h-[42px]" onClick={onClose}>
						Cancel
					</button>
					<button
						className="button button-dark min-h-10 self-center"
						disabled={!start || overlaps}
					>
						Add unavailable days
					</button>
				</div>
			</form>
		</SurfaceDialog>
	);
}
