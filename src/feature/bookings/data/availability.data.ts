export const week = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const;
export type Day = (typeof week)[number];
export type TimeSlot = { start: string; end: string };
export type WeekHours = Record<Day, TimeSlot[]>;
export type UnavailableRange = {
	id: string;
	start: string;
	end: string;
	note: string;
};
export type SettingsTab = "availability" | "pricing";

export const defaultHours: WeekHours = {
	Monday: [
		{ start: "10:00", end: "13:00" },
		{ start: "15:00", end: "18:00" },
	],
	Tuesday: [
		{ start: "10:00", end: "13:00" },
		{ start: "14:00", end: "18:00" },
	],
	Wednesday: [{ start: "10:00", end: "18:00" }],
	Thursday: [
		{ start: "11:00", end: "13:00" },
		{ start: "14:00", end: "18:00" },
	],
	Friday: [{ start: "10:00", end: "16:00" }],
	Saturday: [{ start: "11:00", end: "14:00" }],
	Sunday: [],
};

export const defaultRules = {
	break: "15 min",
	notice: "24 hours",
	advance: "30 days ahead",
} as const;
export const defaultPricing = { video: 1500, voice: 800 };

export const initialAvailability = {
	hours: defaultHours,
	dates: [
		{
			id: "travel",
			start: "2026-10-15",
			end: "2026-10-18",
			note: "Travelling",
		},
	] as UnavailableRange[],
	rules: defaultRules,
	timezone: "Asia/Kolkata (IST)",
	pricing: defaultPricing,
};

export type AvailabilitySettings = typeof initialAvailability;
export const availabilityKey = "creators.availability";

export const ruleOptions = [
	{
		key: "break",
		label: "Break between calls",
		options: ["None", "5 min", "10 min", "15 min", "30 min"],
	},
	{
		key: "notice",
		label: "Notice before a booking",
		options: ["2 hours", "12 hours", "24 hours", "48 hours"],
	},
	{
		key: "advance",
		label: "Book up to",
		options: [
			"7 days ahead",
			"14 days ahead",
			"30 days ahead",
			"60 days ahead",
		],
	},
] as const;

export const sampleConflicts = [
	{
		date: "2026-10-21",
		name: "Ananya Rao",
		description: "Wed, Oct 21 · 6:00 PM · Voice",
	},
	{
		date: "2026-10-22",
		name: "Mamaearth",
		description: "Thu, Oct 22 · 2:00 PM · Video",
	},
];
