"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DesignIcon } from "@/components/designIcon";
import { useAuthSessionQuery } from "@/feature/auth/queries/auth.queries";
import type { WebsiteSettings } from "@/types/api.types";
import {
	defaultWebsite,
	websiteColors,
	websiteFonts,
} from "../data/websitePreview.data";
import {
	useSaveWebsiteMutation,
	useWebsiteQuery,
} from "../queries/website.queries";
import { CreatorPagePreview } from "./creatorPagePreview";
import { WebsiteScreenSkeleton } from "./skeletons/websiteScreen.skeleton";

/** Lets the creator preview and locally save the design's color and font choices. */
export function WebsiteScreen() {
	const router = useRouter();
	const session = useAuthSessionQuery();
	const website = useWebsiteQuery(Boolean(session.data?.user));
	const saveWebsite = useSaveWebsiteMutation();
	const [draft, setSettings] = useState<WebsiteSettings | null>(null);
	const [error, setError] = useState("");
	if (session.isPending || (session.data?.user && website.isPending))
		return <WebsiteScreenSkeleton />;

	const settings = draft ?? website.data?.settings ?? defaultWebsite;
	const username = website.data?.username ?? "aanya";

	/** Saves current preferences before continuing to booking setup. */
	async function continueToBookings() {
		if (!session.data?.user) {
			router.push("/auth");
			return;
		}
		try {
			await saveWebsite.mutateAsync(settings);
			router.push("/bookings/setup");
		} catch (failure) {
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t save the website.",
			);
		}
	}
	const accent = (
		websiteColors.find(({ label }) => label === settings.color) ??
		websiteColors[0]
	).value;
	const font = (
		websiteFonts.find(({ label }) => label === settings.font) ??
		websiteFonts[0]
	).family;

	return (
		<main className="mx-auto max-w-[1440px] px-4 pt-10 pb-14 sm:px-8 xl:px-12">
			<header className="mb-[42px] text-center font-inter">
				<h1 className="text-[30px] leading-9 font-bold text-label">
					Here&apos;s your website
				</h1>
				<p className="mt-1 text-[15px] leading-[18px] text-muted">
					Preview and customize the look — you can always change this
					later.
				</p>
			</header>
			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5625fr)_minmax(300px,1fr)] xl:grid-cols-[800fr_512fr] xl:pr-[9px] xl:gap-[23px]">
				<CreatorPagePreview
					address={"creators.app/" + username}
					accent={accent}
					font={font}
				/>
				<div className="grid gap-[13px] font-inter lg:pt-1">
					<section className="panel grid content-start gap-6 rounded-2xl p-6 shadow-[0_4px_16px_#18171d10] sm:p-7 lg:min-h-[574px]">
						<h2 className="text-xl leading-6 font-bold text-label">
							Make it yours
						</h2>
						<p className="text-[13px] leading-4 text-muted">
							Pick a look for your site. You can change this
							anytime.
						</p>
						<fieldset>
							<legend className="mb-6 text-[13px] leading-4 font-medium text-muted">
								Color
							</legend>
							<div className="flex flex-wrap gap-4">
								{websiteColors.map(({ label, value }) => (
									<label
										key={label}
										className="grid cursor-pointer justify-items-center gap-1.5 text-[11px] leading-[13px] text-subtle"
									>
										<input
											className="peer sr-only"
											type="radio"
											name="site-color"
											value={label}
											checked={settings.color === label}
											onChange={() =>
												setSettings({
													...settings,
													color: label,
												})
											}
										/>
										<span className="grid size-12 place-items-center rounded-full border-2 border-transparent peer-checked:border-ink peer-focus-visible:outline-2">
											<span
												className="size-9 rounded-full"
												style={{
													backgroundColor: value,
												}}
											/>
										</span>
										{label}
									</label>
								))}
							</div>
						</fieldset>
						<fieldset className="grid gap-2.5">
							<legend className="mb-6 text-[13px] leading-4 font-medium text-muted">
								Font
							</legend>
							{websiteFonts.map(({ label, family }) => (
								<label key={label} className="cursor-pointer [&:first-of-type>span]:min-h-[46px] [&:nth-of-type(3)>span]:min-h-[45px]">
									<input
										className="peer sr-only"
										type="radio"
										name="site-font"
										value={label}
										checked={settings.font === label}
										onChange={() =>
											setSettings({
												...settings,
												font: label,
											})
										}
									/>
									<span
										className="flex items-center gap-3 rounded-[10px] border border-line bg-[#f1f0ec] px-3.5 py-2.5 text-[13px] leading-4 text-label peer-checked:border-ink peer-checked:ring-1 peer-checked:ring-inset peer-checked:ring-ink peer-focus-visible:outline-2"
									>
										<span className="text-lg leading-[22px]" style={{ fontFamily: family }}>Aa</span>
										{label}
									</span>
								</label>
							))}
						</fieldset>
					</section>
					<div className="panel grid content-start gap-6 rounded-2xl p-6 text-muted lg:min-h-[172px] shadow-[0_4px_16px_#18171d10] sm:p-7">
						{[
							[
								"photo",
								"Post exclusive content for your subscribers",
							],
							["credit", "Sell memberships & one-off unlocks"],
							[
								"link",
								"Replace every other bio link with this one",
							],
						].map(([icon, label]) => (
							<p key={label} className="flex items-center gap-3 leading-[19px]">
								<DesignIcon name={icon} size={19} />
								{label}
							</p>
						))}
					</div>
				</div>
			</div>
			{error && (
				<p role="alert" className="mt-6 text-sm text-red-600">
					{error}
				</p>
			)}
			<div className="mt-[42px] flex flex-wrap gap-[17px]">
				<button
					type="button"
					disabled={saveWebsite.isPending}
					className="button min-h-16 min-w-[200px] rounded-lg border-transparent bg-[#592eff] text-base font-semibold text-white hover:bg-[#4a20e5] sm:min-w-[278px]"
					onClick={() => void continueToBookings()}
				>
					{saveWebsite.isPending ? "Saving…" : "Complete Building the Website"}
				</button>
				<Link
					className="button min-h-16 min-w-[170px] rounded-lg bg-[#fafaf8] text-base font-semibold sm:min-w-[217px]"
					href="/dashboard"
				>
					Skip to Dashboard
				</Link>
			</div>
		</main>
	);
}
