import { z } from "zod";

export const emailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(z.email().max(254));
export const passwordSchema = z
	.string()
	.min(15, "Use at least 15 characters.")
	.max(128);
export const phoneSchema = z.e164();
export const codeSchema = z
	.string()
	.regex(/^\d{6}$/, "Enter the six-digit verification code.");
export const usernameSchema = z
	.string()
	.trim()
	.toLowerCase()
	.regex(
		/^[a-z0-9](?:[a-z0-9._]{1,28})[a-z0-9]$/,
		"Use 3–30 letters or numbers, with dots or underscores only in the middle.",
	);

export const profileSchema = z.strictObject({
	firstName: z.string().trim().min(1).max(80),
	lastName: z.string().trim().min(1).max(80),
	username: usernameSchema,
	avatar: z.union([
		z.literal(""),
		z
			.string()
			.max(200_000)
			.regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/),
	]),
});

export const websiteSettingsSchema = z.strictObject({
	color: z.enum(["Purple", "Charcoal", "Orange", "Red"]),
	font: z.enum(["Geist", "Figtree", "DM Sans", "Urbanist"]),
});
