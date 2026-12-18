"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { week } from "../data/availability.data";
import { useAuthSessionQuery, useSignOutMutation } from "@/feature/auth/queries/auth.queries";
import { fanRequestSchema } from "../schemas/booking.schema";
import {
	useGuestBookingRequestsQuery,
	usePublicBookingQuery,
	useRequestBookingMutation,
} from "../queries/bookings.queries";
import { formatTimeSlot } from "../utils/formatTimeSlot.utils";
import { GuestBookingRequests } from "./guestBookingRequests";
import { PublicBookingRequestSkeleton, PublicBookingScreenSkeleton } from "./skeletons/publicBookingScreen.skeleton";

/** Presents a creator's published offering and submits booking requests for signed-in guests. */
export function PublicBookingScreen({ username }: { username: string }) {
	const page = usePublicBookingQuery(username);
	const session = useAuthSessionQuery();
	const logout = useSignOutMutation();
	const userId = session.data?.user.id;
	const requests = useGuestBookingRequestsQuery(username, userId);
	const mutation = useRequestBookingMutation();
	const [error, setError] = useState("");
	const [sent, setSent] = useState(false);
	const money = new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0,
	});

	/** Converts the device's selected local time into a timestamp for server availability checks. */
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const input = new FormData(event.currentTarget);
		const date = new Date(String(input.get("date") ?? ""));
		const checked = fanRequestSchema.safeParse({
			startsAt: Number.isFinite(date.getTime()) ? date.toISOString() : "",
			mode: input.get("mode"),
			message: input.get("message") ?? "",
		});
		if (!checked.success) {
			setError("Enter a date, time, and call type.");
			return;
		}

		setError("");
		try {
			await mutation.mutateAsync({ username, booking: checked.data });
			setSent(true);
		} catch (failure) {
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t request this booking.",
			);
		}
	}

	if (page.isPending) return <PublicBookingScreenSkeleton />;
	if (page.isError)
		return (
			<main className="mx-auto max-w-xl p-8">
				<h1 className="text-2xl">
					This booking link is unavailable
				</h1>
			</main>
		);
	const info = page.data;
	const returnTarget = "/book/" + info.username;

	return (
		<main className="mx-auto grid max-w-[780px] grid-cols-1 gap-5 p-5 sm:p-10">
			<header>
				<div className="flex items-center justify-between gap-3 text-sm text-muted">
					<Link href="/">Creators.app</Link>
					{userId && (
						<button type="button" disabled={logout.isPending || mutation.isPending}
							onClick={() => logout.mutate(undefined, {
								onSuccess: () => {
									setError("");
									setSent(false);
								},
							})}>
							{logout.isPending ? "Signing out…" : "Sign out"}
						</button>
					)}
				</div>
				{logout.isError && <p role="alert" className="text-sm text-red-700">Couldn’t sign out. Try again.</p>}
				<h1 className="mt-3 text-3xl font-semibold [overflow-wrap:anywhere]">
					Book a call with {info.name}
				</h1>
				<p className="mt-2 text-sm text-muted">
					Creator timezone: {info.timezone}. Choose a time in your
					device’s timezone.
				</p>
			</header>
			<section className="panel grid gap-4 p-5">
				<h2 className="text-lg font-semibold">Weekly hours</h2>
				<dl className="grid gap-2 text-sm">
					{week.map((day) => (
						<div
							key={day}
							className="flex flex-wrap justify-between gap-2 border-b border-line pb-2"
						>
							<dt>{day}</dt>
							<dd className="text-muted">
								{info.hours[day].length
									? info.hours[day].map(formatTimeSlot).join(", ")
									: "Unavailable"}
							</dd>
						</div>
					))}
				</dl>
			</section>
			{userId && requests.data && <GuestBookingRequests requests={requests.data} onRebook={() => setSent(false)} />}
			{userId && requests.isError && (
				<p role="alert" className="text-sm text-muted">
					Couldn’t load your booking requests.{" "}
					<button type="button" className="underline" onClick={() => void requests.refetch()}>Retry</button>
				</p>
			)}
			<section id="request-booking" className="panel p-5">
				<h2 className="text-lg font-semibold">Request a call</h2>
				{userId && sent ? (
					<div className="mt-3 grid gap-2">
						<p role="status">Request sent. The creator will review it before it’s confirmed.</p>
						<button type="button" className="justify-self-start text-sm underline" onClick={() => setSent(false)}>
							Request another call
						</button>
					</div>
				) : session.isPending ? (
					<PublicBookingRequestSkeleton />
				) : !session.data?.user ? (
					<Link
						className="button button-dark mt-3"
						href={
							"/auth?returnTo=" + encodeURIComponent(returnTarget)
						}
					>
						Sign in to request a call
					</Link>
				) : (
					<form
						key={userId}
						className="mt-3 grid grid-cols-1 gap-4"
						onSubmit={(event) => void submit(event)}
					>
						<label className="grid gap-1 text-sm">
							Call type
							<select name="mode" className="field">
								<option value="video">
									Video · 30 min ·{" "}
									{money.format(info.pricing.video)}
								</option>
								<option value="voice">
									Voice · 15 min ·{" "}
									{money.format(info.pricing.voice)}
								</option>
							</select>
						</label>
						<label className="grid gap-1 text-sm">
							Date and time
							<input
								name="date"
								type="datetime-local"
								required
								className="field"
							/>
						</label>
						<label className="grid gap-1 text-sm">
							Message (optional)
							<textarea
								name="message"
								maxLength={500}
								className="field"
							/>
						</label>
						{error && (
							<p role="alert" className="text-sm text-red-600">
								{error}
							</p>
						)}
						<button
							className="button button-dark justify-self-start"
							disabled={mutation.isPending || logout.isPending}
						>
							{mutation.isPending
								? "Sending…"
								: "Send booking request"}
						</button>
					</form>
				)}
			</section>
		</main>
	);
}
