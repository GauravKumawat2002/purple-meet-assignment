export const websiteColors = [
	{ label: "Purple", value: "#592eff" },
	{ label: "Charcoal", value: "#000100" },
	{ label: "Orange", value: "#ff4d00" },
	{ label: "Red", value: "#e9281f" },
] as const;

export const websiteFonts = [
	{ label: "Geist", family: "Geist Variable" },
	{ label: "Figtree", family: "Figtree Variable" },
	{ label: "DM Sans", family: "DM Sans Variable" },
	{ label: "Urbanist", family: "Urbanist Variable" },
] as const;

export const previewHighlights = [
	"Yoga",
	"Recipes",
	"Studio",
	"Q&A",
	"Travel",
	"Tips",
];

export const previewPosts = [
	{
		id: "market",
		time: "1h ago",
		body: "Sunday market haul + what’s in my studio bag this week",
		kind: "grid",
	},
	{
		id: "yoga",
		time: "2h ago",
		body: "Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the most useful thing you can do is keep showing up.",
		kind: "text",
	},
	{ id: "studio", time: "5h ago", body: "Studio shoot", kind: "grid" },
	{
		id: "breath",
		time: "18h ago",
		body: "Quick tip: reset your breath before a hard set",
		kind: "video",
	},
	{
		id: "cardio",
		time: "20h ago",
		body: "“Zone 2 cardio this week — who’s in?”",
		kind: "text",
	},
	{
		id: "members",
		time: "2 days ago",
		body: "Full studio walkthrough + gear list (members bonus cut)",
		kind: "locked",
	},
	{
		id: "vote",
		time: "2d ago",
		body: "Which workout style should I cover next week?",
		kind: "poll",
	},
	{
		id: "workshop",
		time: "4 days ago",
		body: "Behind the scenes prepping for next month’s workshop",
		kind: "locked",
	},
	{
		id: "voice",
		time: "4d ago",
		body: "Voice note: staying consistent when motivation dips",
		kind: "audio",
	},
	{
		id: "morning",
		time: "6d ago",
		body: "Morning routine flatlay",
		kind: "photo",
	},
] as const;

export const defaultWebsite = { color: "Purple", font: "Geist" } as const;
