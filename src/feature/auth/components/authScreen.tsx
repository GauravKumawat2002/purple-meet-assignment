"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useStore } from "zustand";
import { DesignIcon } from "@/components/designIcon";
import { LoadingStatus } from "@/components/skeletons/loadingStatus";
import { SkeletonBlock } from "@/components/skeletons/skeletonBlock";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { HomeScreen } from "@/feature/home/components/homeScreen";
import { ApiClientError } from "@/service/apiClient.service";
import {
	emailSchema,
	passwordSchema,
	phoneSchema,
} from "@/feature/auth/schemas/auth.schema";
import {
	useAuthCapabilitiesQuery,
	useAuthSessionQuery,
	useCreatorProfileQuery,
} from "../queries/auth.queries";
import {
	requestPasswordReset,
	resendVerificationEmail,
	sendPhoneCode,
	signInEmail,
	signUpEmail,
	startSocialSignIn,
} from "../service/auth.service";
import { createAuthStore, type AuthStep } from "../store/auth.store";
import { normalizePhone } from "../utils/normalizePhone.utils";
import { AuthInlineError } from "./authInlineError";
import { CreatorProfileForm } from "./creatorProfileForm";
import { AuthMethodsSkeleton } from "./skeletons/authScreen.skeleton";
import { CreatorProfileFormSkeleton } from "./skeletons/creatorProfileForm.skeleton";
import { VerificationFormSkeleton } from "./skeletons/verificationForm.skeleton";

const VerificationForm = lazy(() =>
	import("./verificationForm").then(({ VerificationForm }) => ({
		default: VerificationForm,
	})),
);

const titles = {
	email: "Welcome to Creators.app",
	phone: "Welcome to Creators.app",
	signIn: "Enter your password",
	signUp: "Create a password",
	reset: "Reset your password",
	inbox: "Check your inbox",
	verifyEmail: "Verify your email",
};
const buttons = {
	email: "Continue with Email",
	phone: "Send Code",
	signIn: "Log In",
	signUp: "Create Account",
	reset: "Send Reset Link",
	inbox: "Back to Log In",
	verifyEmail: "Back to sign in",
};
const socialProviders = [
	{ id: "google", label: "Google" },
	{ id: "apple", label: "Apple" },
] as const;
const dialogPosition = {
	signIn: "auth-signin-dialog",
	signUp: "auth-signup-dialog",
	reset: "auth-recovery-dialog",
	inbox: "auth-recovery-dialog",
	verification: "auth-verification-dialog",
	profile: "auth-profile-dialog",
	email: "",
	phone: "auth-phone-dialog",
	verifyEmail: "",
} satisfies Record<AuthStep, string>;

/** Runs onboarding over the original landing frame using server-backed authentication. */
export function AuthScreen({
	initialStep = "email",
	preferSignUp = false,
	returnTo = "/auth/profile",
	socialError,
	googleStartFrom,
	editProfile = false,
}: {
	initialStep?: AuthStep;
	preferSignUp?: boolean;
	returnTo?: string;
	socialError?: "cancelled" | "failed";
	googleStartFrom?: string;
	editProfile?: boolean;
}) {
	const router = useRouter();
	const client = useQueryClient();
	const [store] = useState(() => createAuthStore(initialStep));
	const step = useStore(store, (value) => value.step);
	const setStep = useStore(store, (value) => value.moveTo);
	const { data: capabilities, isError: unavailable, isPending: loadingMethods, isFetching: retrying, refetch: loadMethods } =
		useAuthCapabilitiesQuery();
	const session = useAuthSessionQuery();
	const profile = useCreatorProfileQuery(
		step === "profile" && Boolean(session.data?.user),
	);
	const [onboardingSaved, setOnboardingSaved] = useState(false);
	const hasSavedProfile = session.isSuccess && profile.isSuccess && Boolean(profile.data);
	const returningCreator = step === "profile" && hasSavedProfile && !editProfile && !onboardingSaved;
	const editingCreator = step === "profile" && hasSavedProfile && editProfile;
	const [email, setEmail] = useState("");
	const [emailNextStep, setEmailNextStep] = useState<"signUp" | "signIn" | "reset">(preferSignUp ? "signUp" : "signIn");
	const [phone, setPhone] = useState("");
	const [country, setCountry] = useState("+91");
	const [challengePhone, setChallengePhone] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState(
		socialError === "cancelled"
			? "Sign-in was cancelled. Try again or use email."
			: socialError === "failed"
				? "Couldn’t sign in with that provider. Try again or use email."
				: "",
	);
	const [busy, setBusy] = useState(false);
	const [resent, setResent] = useState(false);
	const [deliveryRestricted, setDeliveryRestricted] = useState(false);

	useEffect(() => {
		if (returningCreator) router.replace("/dashboard");
	}, [returningCreator, router]);

	useEffect(() => {
		if (!googleStartFrom || !capabilities?.google || !document.referrer) return;
		if (new URL(document.referrer).origin !== googleStartFrom) return;
		const query = new URLSearchParams(window.location.search);
		if (query.get("social") !== "google") return;
		query.delete("social");
		window.history.replaceState(window.history.state, "", "/auth" + (query.size ? "?" + query : ""));
		void startSocialSignIn("google", returnTo).catch(() => {
			setError("Couldn’t open Google sign-in. Try again or use email.");
		});
	}, [googleStartFrom, capabilities?.google, returnTo]);

	const fullPhone = normalizePhone(phone, country);
	const isIdentity = step === "email" || step === "phone";
	const isRecovery = step === "reset" || step === "inbox";
	const isPassword = step === "signIn" || step === "signUp";
	const filledEmail = step === "email" && !error && emailSchema.safeParse(email).success;
	const invalidEmail = step === "email" && Boolean(error && email.trim()) && !emailSchema.safeParse(email).success;
	const description = {
		email: "Please sign in or sign up below.",
		phone: "Please sign in or sign up below.",
		signIn: "Welcome back! Enter your password to continue.",
		signUp: "You're creating a new Creators.app account.",
		reset: "We'll send a reset link to the email above.",
		inbox: `If registered, we’ll send a reset link to ${email}.`,
		verifyEmail: "Check your inbox for a link to verify your email.",
	};

	/** Switches views and clears transient password input. */
	function move(next: AuthStep) {
		if (next === "signIn" || next === "signUp") setEmailNextStep(next);
		setPassword("");
		setShowPassword(false);
		setError("");
		setDeliveryRestricted(false);
		setResent(false);
		setStep(next);
	}

	/** Keeps a blocked email or SMS request actionable while preserving the booking destination. */
	function showFailure(failure: unknown) {
		setDeliveryRestricted(failure instanceof ApiClientError &&
			["EMAIL_DELIVERY_RESTRICTED", "SMS_DELIVERY_RESTRICTED"].includes(failure.code));
		setError(failure instanceof ApiClientError && failure.code === "INVALID_EMAIL_OR_PASSWORD"
			? "Incorrect email or password. Try again or reset it."
			: failure instanceof Error ? failure.message : "Couldn’t complete this step.");
	}

	/** Opens the provider with the original return path and resets the UI if starting it fails. */
	async function socialSignIn(provider: "google" | "apple") {
		if (busy) return;
		setError("");
		setBusy(true);
		try {
			await startSocialSignIn(provider, returnTo);
		} catch (failure) {
			showFailure(failure);
		} finally {
			setBusy(false);
		}
	}

	/** Resends the email for the current step while keeping the form and destination in place. */
	async function resendEmail() {
		if (busy) return;
		setBusy(true);
		setError("");
		setResent(false);
		try {
			if (step === "inbox") await requestPasswordReset(email, returnTo);
			else await resendVerificationEmail(email, returnTo);
			setResent(true);
		} catch (failure) {
			showFailure(failure);
		} finally {
			setBusy(false);
		}
	}

	/** Clears the previous identity and continues to creator entry or the requested booking. */
	function authenticated() {
		client.clear();
		router.replace(returnTo);
	}

	/** Validates the selected form and advances only after the server confirms the action. */
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy) return;
		setError("");
		if (step === "email") {
			const value = emailSchema.safeParse(email);
			if (!value.success) {
				setError("Please enter a valid email address.");
				return;
			}
			setEmail(value.data);
			move(emailNextStep);
			return;
		}
		if (step === "phone" && !phoneSchema.safeParse(fullPhone).success) {
			setError("Please enter a valid mobile number.");
			return;
		}
		if (step === "signUp" && !passwordSchema.safeParse(password).success) {
			setError("Use a password with 15–128 characters.");
			return;
		}

		setBusy(true);
		try {
			switch (step) {
				case "phone":
					await sendPhoneCode(fullPhone);
					setChallengePhone(fullPhone);
					move("verification");
					break;
				case "signIn":
					await signInEmail({ email, password });
					authenticated();
					break;
				case "signUp": {
					const created = await signUpEmail(
						{ email, password },
						returnTo,
					);
					if (created.token) authenticated();
					else move("verifyEmail");
					break;
				}
				case "reset":
					await requestPasswordReset(email, returnTo);
					move("inbox");
					break;
				case "inbox":
				case "verifyEmail":
					move("signIn");
					break;
			}
		} catch (failure) {
			if (step === "signIn" && failure instanceof ApiClientError && failure.code === "EMAIL_NOT_VERIFIED") {
				move("verifyEmail");
				return;
			}
			showFailure(failure);
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="fixed inset-0 overflow-hidden bg-paper">
			<div
				className={
					"pointer-events-none -translate-y-[26px] " +
					(isIdentity
						? "opacity-20 blur-[2px]"
						: "opacity-50 blur-[9.3px]")
				}
			>
				<HomeScreen isBackdrop />
			</div>
			<SurfaceDialog
				titleId="auth-title"
				maxWidth={step === "profile" ? 440 : 560}
				className={
					"auth-dialog border border-line " +
					dialogPosition[step] +
					(filledEmail ? " auth-email-filled" : "") +
					(invalidEmail ? " auth-email-error" : "")
				}
				onClose={() => router.push(editingCreator ? "/dashboard" : "/")}
			>
				{step === "profile" ? (
					session.isPending ||
					(session.data?.user && profile.isPending) ||
					onboardingSaved ||
					returningCreator ? (
						<>
							<h1 id="auth-title" className="sr-only">Creator profile</h1>
							<LoadingStatus label={returningCreator ? "Opening your workspace" : "Loading creator profile"}>
								<CreatorProfileFormSkeleton />
							</LoadingStatus>
						</>
					) : session.isError || (session.data?.user && profile.isError) ? (
						<div className="grid gap-4 p-10">
							<h1 id="auth-title">Couldn’t load your profile</h1>
							<button type="button" className="button button-dark" onClick={() => void (session.isError ? session.refetch() : profile.refetch())}>Try again</button>
						</div>
					) : session.data?.user ? (
						<CreatorProfileForm
							key={session.data.user.id}
							initialProfile={profile.data}
							editing={editingCreator}
							onComplete={() => {
								if (!editingCreator) setOnboardingSaved(true);
								router.replace(editingCreator ? "/dashboard" : "/website");
							}}
						/>
					) : (
						<div className="grid gap-4 p-10">
							<h1 id="auth-title">
								Sign in to complete your profile
							</h1>
							<button
								type="button"
								className="button button-dark"
								onClick={() => router.push("/auth")}
							>
								Sign in
							</button>
						</div>
					)
				) : step === "verification" ? (
					<Suspense fallback={<VerificationFormSkeleton />}>
						<VerificationForm
							phone={challengePhone}
							onVerify={authenticated}
							onBack={() => move("phone")}
							onUseEmail={() => move("email")}
						/>
					</Suspense>
				) : (
					<>
						<form
							noValidate
							onSubmit={(event) => void submit(event)}
							className={
								"grid grid-cols-1 gap-6 px-6 py-8 sm:px-12 " +
								(isIdentity
									? "sm:pt-12 " +
										(step === "email"
											? "sm:pb-8"
									: "sm:pb-[33px]")
								: "sm:py-12")
							}
						>
							{!isIdentity && (
								<>
									<button
										type="button"
										aria-label="Back"
										disabled={busy}
										className="size-4 justify-self-start"
										onClick={() =>
											move(
												step === "inbox" ? "reset" : isRecovery ? "signIn" : "email",
											)
										}
									>
										<DesignIcon name="back" />
									</button>
									<div className="flex min-h-14 max-w-full items-center justify-between gap-5 rounded-[8px] bg-[#f1f0ec] px-4 py-2 text-label">
										<span className="truncate">
											{email}
										</span>
										<button
											type="button"
											disabled={busy}
											className="shrink-0 font-semibold text-ink"
											onClick={() => {
												if (isRecovery) setEmailNextStep("reset");
												move("email");
											}}
										>
											Edit
										</button>
									</div>
								</>
							)}
							<div
								className={
									isIdentity
										? "grid justify-items-center text-center"
										: ""
								}
							>
								{isIdentity && (
									<Image
										src="/design/brandMark.png"
										alt=""
										width={72}
										height={72}
										className="mb-6 rounded-full"
									/>
								)}
								<h1
									id="auth-title"
									className={
										(isIdentity
											? "text-xl font-semibold"
											: "text-lg font-medium") +
										" leading-7 text-label"
									}
								>
									{titles[step]}
								</h1>
								<p className="mt-1 leading-6 wrap-anywhere text-muted">
									{description[step]}
								</p>
							</div>
							{isIdentity && (
								<>
									<div className="flex items-center justify-between gap-2 text-base text-label">
										<label
											htmlFor="identifier"
											className="font-semibold"
										>
											{step === "email"
												? "Email"
												: "Mobile number"}
										</label>
										{step === "email" && loadingMethods ? (
											<SkeletonBlock className="h-6 w-36" />
										) : (
											<button
												type="button"
												disabled={busy || (step === "email" && !capabilities?.phone)}
												title={step === "email" && !capabilities?.phone ? "Mobile sign-in is unavailable" : undefined}
												className="inline-flex items-center gap-1.5 font-semibold text-muted"
												onClick={() => move(step === "email" ? "phone" : "email")}
											>
												<DesignIcon name="phone" />
												{step === "email" ? "Use Mobile Number" : "Use Email"}
											</button>
										)}
									</div>
									{step === "email" ? (
										<input
											id="identifier"
											type="email"
											autoComplete="email"
											placeholder="you@email.com"
											className="field"
											value={email}
											aria-invalid={Boolean(error)}
											aria-describedby={
												error ? "auth-error" : undefined
											}
											onChange={(event) => {
												setEmail(event.target.value);
												setError("");
											}}
										/>
									) : (
										<div className="flex min-h-14 items-center gap-1 rounded-lg border border-line bg-white px-[15px] text-label has-[input[aria-invalid=true]]:border-[#db332e]">
											<select
												aria-label="Country calling code"
												value={country}
												disabled={busy}
												onChange={(event) =>
													setCountry(
														event.target.value,
													)
												}
												className="w-auto appearance-none bg-transparent py-2 text-label hover:underline"
											>
												<option>+91</option>
												<option>+1</option>
												<option>+44</option>
												<option>+81</option>
											</select>
											<input
												id="identifier"
												type="tel"
												autoComplete="tel-national"
												placeholder={country === "+91" ? "00000 00000" : "Mobile number"}
												className="min-w-0 grow py-2 placeholder:text-subtle"
												value={phone}
												disabled={busy}
												aria-invalid={Boolean(error)}
												aria-describedby={
													error
														? "auth-error"
														: undefined
												}
												onChange={(event) => {
													setDeliveryRestricted(false);
													setPhone(
														event.target.value,
													);
													setError("");
												}}
											/>
										</div>
									)}
								</>
							)}
							{isPassword && (
								<div className="grid gap-2">
									<div className="relative">
										<label
											className="sr-only"
											htmlFor="password"
										>
											Password
										</label>
										<input
											id="password"
											readOnly={busy}
											type={
												showPassword
													? "text"
													: "password"
											}
											value={password}
											onChange={(event) => {
												setPassword(event.target.value);
												setError("");
											}}
											autoComplete={
												step === "signUp"
													? "new-password"
													: "current-password"
											}
											placeholder={step === "signUp" ? "Create a password" : "Enter your password"}
											className="field pr-12"
											aria-invalid={Boolean(error)}
											aria-describedby={error ? "auth-error" : step === "signUp" ? "password-requirements" : undefined}
											maxLength={128}
										/>
										<button
											type="button"
											onClick={() =>
												setShowPassword(!showPassword)
											}
											aria-label={
												showPassword
													? "Hide password"
													: "Show password"
											}
											aria-pressed={showPassword}
											className="absolute top-1/2 right-4 -translate-y-1/2 text-muted"
										>
											<DesignIcon
												name="eye"
												size={20}
												className={
													showPassword
														? "opacity-50"
														: ""
												}
											/>
										</button>
									</div>
									{step === "signIn" && error && <AuthInlineError id="auth-error" message={error} />}
									<div className={
										"flex flex-wrap items-start justify-between gap-x-3 gap-y-2 " +
										(step === "signIn" ? "min-h-6" : "mt-1")
									}>
										{step === "signUp" ? (
											error
												? <AuthInlineError id="auth-error" message={error} />
												: <p id="password-requirements" className="font-inter text-xs leading-[15px] text-subtle">Use a password with 15–128 characters.</p>
										) : (
											<button
												type="button"
												disabled={busy}
												className="text-[13px] leading-6 text-muted underline"
												onClick={() => move("signUp")}
											>
												Create an account
											</button>
										)}
										{step === "signIn" && capabilities?.recovery && (
											<button
												type="button"
												disabled={busy}
												className="text-base leading-6 font-semibold text-ink"
												onClick={() => move("reset")}
											>
												Forgot password?
											</button>
										)}
										{step === "signUp" && (
											<button
												type="button"
												disabled={busy}
												className="text-xs leading-[15px] text-muted underline"
												onClick={() => move("signIn")}
											>
												Already have an account? Sign in
											</button>
										)}
									</div>
								</div>
							)}
							{error && !isPassword && <AuthInlineError id="auth-error" message={error} />}
							{deliveryRestricted && capabilities?.google && (
								<button type="button" className="button min-h-[42px] rounded-[12px] bg-[#fafaf8] text-base" disabled={busy} onClick={() => void socialSignIn("google")}>
									<DesignIcon name="google" size={20} /> Sign in with Google
								</button>
							)}
							<button
								className="button button-dark min-h-12 w-full rounded-[8px] px-6 text-base font-semibold"
								disabled={
									busy ||
									unavailable ||
									(step === "email" && !email.trim()) ||
									(step === "phone" && !phone.trim()) ||
									(step === "signUp" && Boolean(error) && !passwordSchema.safeParse(password).success) ||
									(isPassword && !password)
								}
							>
								{busy ? "Please wait…" : buttons[step]}
							</button>
							{unavailable && (
								<p role="status" className="text-sm text-muted">
									Authentication is temporarily unavailable.{" "}
									<button type="button" className="underline" disabled={retrying} onClick={() => void loadMethods()}>
										{retrying ? "Retrying…" : "Try again"}
									</button>
								</p>
							)}
							{step === "inbox" && (
								<p className="font-inter text-[13px] leading-4 text-subtle">
									{resent ? <span role="status">Check your inbox for a fresh link.</span> : (
										<>
											Didn&apos;t get it?{" "}
											<button type="button" className="font-semibold underline" disabled={busy} onClick={() => void resendEmail()}>
												Resend link
											</button>
										</>
									)}
								</p>
							)}
							{step === "verifyEmail" && (
								<div className="grid gap-2 text-sm">
									<button
										type="button"
										disabled={busy}
										className="justify-self-start text-muted underline"
										onClick={() => void resendEmail()}
									>
										Resend verification link
									</button>
									{resent && <p role="status" className="text-muted">Check your inbox for a fresh link.</p>}
								</div>
							)}
						</form>
						{step === "email" && loadingMethods && (
							<LoadingStatus label="Loading sign-in options">
								<AuthMethodsSkeleton />
							</LoadingStatus>
						)}
						{step === "email" && !loadingMethods && (
							<div className="grid gap-3 border-t border-[#f0eeeb] px-6 pt-8 pb-10 sm:px-12 sm:pb-12">
								{socialProviders.map(({ id, label }) => (
									<button
										key={id}
										type="button"
										disabled={busy || !capabilities?.[id]}
										title={!capabilities?.[id] ? `${label} sign-in is unavailable` : undefined}
										className="button min-h-[42px] gap-2.5 rounded-[12px] bg-[#fafaf8] text-base font-semibold text-label disabled:border-line disabled:bg-[#fafaf8] disabled:text-label"
										onClick={() => void socialSignIn(id)}
									>
										<DesignIcon
											name={id}
											size={20}
										/>
										Sign in with {label}
									</button>
								))}
							</div>
						)}
					</>
				)}
			</SurfaceDialog>
		</div>
	);
}
