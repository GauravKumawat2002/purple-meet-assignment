import { z } from "zod";

import { maxDailySlots } from "../data/availability.data";

const hours = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const timeSlot = z.strictObject({ start: hours, end: hours });
const dateRange = z
	.strictObject({
		id: z.uuid(),
		start: z.iso.date(),
		end: z.iso.date(),
		note: z.string().trim().max(80),
	})
	.refine(
		({ start, end }) =>
			start <= end &&
			(Date.parse(end) - Date.parse(start)) / 86_400_000 <= 365,
		"Choose a date range of up to 366 days.",
	);

export const bookingIdSchema = z.uuid();
export const bookingActionSchema = z.discriminatedUnion("action", [
	z.strictObject({
		action: z.literal("accept"),
		revision: z.int().nonnegative(),
	}),
	z.strictObject({
		action: z.literal("decline"),
		revision: z.int().nonnegative(),
		reason: z.enum([
			"I’m not available then",
			"Not something I offer",
			"Fully booked this week",
			"Other",
		]),
		message: z.string().trim().max(300),
		shareLink: z.boolean(),
	}),
	z.strictObject({
		action: z.literal("undo-decline"),
		revision: z.int().nonnegative(),
	}),
	z.strictObject({
		action: z.literal("cancel"),
		revision: z.int().nonnegative(),
	}),
]);
export const brandCallSchema = z.strictObject({
	name: z.string().trim().min(1).max(100),
	startsAt: z.iso.datetime({ offset: true }),
});
export const fanRequestSchema = z.strictObject({
	startsAt: z.iso.datetime({ offset: true }),
	mode: z.enum(["video", "voice"]),
	message: z.string().trim().max(500),
});

export const timezones = [
	"Asia/Kolkata (IST)",
	"UTC",
	"America/New_York",
	"Europe/London",
] as const;
export const days = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const;

export const availabilitySchema = z
	.strictObject({
		hours: z.record(z.enum(days), z.array(timeSlot).max(maxDailySlots)),
		dates: z.array(dateRange).max(50),
		rules: z.strictObject({
			break: z.enum(["None", "5 min", "10 min", "15 min", "30 min"]),
			notice: z.enum(["2 hours", "12 hours", "24 hours", "48 hours"]),
			advance: z.enum([
				"7 days ahead",
				"14 days ahead",
				"30 days ahead",
				"60 days ahead",
			]),
		}),
		timezone: z.enum(timezones),
		pricing: z.strictObject({
			video: z.int().min(0).max(1_000_000),
			voice: z.int().min(0).max(1_000_000),
		}),
	})
	.superRefine(({ hours, dates }, ctx) => {
		for (const day of days) {
			const ordered = [...hours[day]].sort((a, b) =>
				a.start.localeCompare(b.start),
			);
			const conflict = ordered.some(
				(slot, i) =>
					slot.end <= slot.start ||
					(i > 0 && slot.start < ordered[i - 1].end),
			);
			if (conflict)
				ctx.addIssue({
					code: "custom",
					path: ["hours", day],
					message: day + " contains invalid or overlapping hours.",
				});
		}
		const orderedDates = [...dates].sort((a, b) =>
			a.start.localeCompare(b.start),
		);
		if (
			new Set(dates.map(({ id }) => id)).size !== dates.length ||
			orderedDates.some(
				(item, i) => i > 0 && item.start <= orderedDates[i - 1].end,
			)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["dates"],
				message:
					"Unavailable dates must have unique IDs and may not overlap.",
			});
		}
	});

export const saveAvailabilitySchema = z.strictObject({
	revision: z.int().nonnegative(),
	settings: availabilitySchema,
});
