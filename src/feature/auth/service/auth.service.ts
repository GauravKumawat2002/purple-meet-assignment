import { endpoints } from "@/endpoints";
import { apiClient, ApiClientError } from "@/service/apiClient.service";
import type {
	ApiSuccess,
	AuthCapabilities,
	CreatorProfile,
} from "@/types/api.types";
import { bookingReturnPath } from "../utils/bookingReturnPath.utils";

type Credentials = { email: string; password: string };
type Session = {
	user: { id: string; name: string; email: string; emailVerified: boolean };
};

/** Loads the identity methods enabled by the server. */
export async function getAuthCapabilities(signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<AuthCapabilities>>(
			endpoints.auth.capabilities,
			{ signal },
		)
	).data.data;
}

/** Loads the current cookie-backed session without persisting identity in the browser. */
export async function getAuthSession(signal?: AbortSignal) {
	return (
		await apiClient.get<Session | null>(endpoints.auth.session, { signal })
	).data;
}

/** Signs in using the submitted email and password. */
export async function signInEmail(input: Credentials) {
	await apiClient.post(endpoints.auth.signIn, input);
}

/** Creates an account and returns whether identity verification is still needed. */
export async function signUpEmail(
	input: Credentials,
	callbackURL = "/auth/profile",
) {
	return (
		await apiClient.post<{ token: string | null }>(endpoints.auth.signUp, {
			...input,
			name: "Creator",
			callbackURL,
		})
	).data;
}

/** Requests a fresh verification link for the pending email address. */
export async function resendVerificationEmail(email: string, callbackURL: string) {
	await apiClient.post(endpoints.auth.sendVerificationEmail, { email, callbackURL });
}

/** Ends the active server session. */
export async function signOut() {
	await apiClient.post(endpoints.auth.signOut, {});
}

/** Starts a configured provider's OAuth redirect. */
export async function startSocialSignIn(provider: "google" | "apple", callbackURL = "/auth/profile") {
	const hostedOrigin = process.env.NEXT_PUBLIC_CREATORS_API_ORIGIN;
	// The OAuth state cookie must be issued on the registered callback host.
	if (provider === "google" && hostedOrigin && hostedOrigin !== window.location.origin) {
		const params = new URLSearchParams({ social: provider });
		const booking = bookingReturnPath(callbackURL);
		if (booking) params.set("returnTo", booking);
		window.location.assign(hostedOrigin + "/auth?" + params);
		return;
	}
	const retry = new URLSearchParams({ social: "retry", returnTo: callbackURL });
	const { data } = await apiClient.post<{ url: string }>(
		endpoints.auth.social,
		{ provider, callbackURL, errorCallbackURL: "/auth?" + retry, disableRedirect: true },
	);
	const url = new URL(data.url, window.location.origin);
	const providerOrigin = provider === "google" ? "https://accounts.google.com" : "https://appleid.apple.com";
	if (url.origin !== providerOrigin) {
		throw new Error("The sign-in redirect could not be verified.");
	}
	window.location.assign(url.href);
}

/** Requests a password reset without revealing whether an account exists. */
export async function requestPasswordReset(email: string, returnTo?: string) {
	const booking = bookingReturnPath(returnTo);
	await apiClient.post(endpoints.auth.requestReset, {
		email,
		redirectTo: booking ? "/auth/reset?" + new URLSearchParams({ returnTo: booking }) : "/auth/reset",
	});
}

/** Uses a single-use server reset token to update the account password. */
export async function resetPassword(input: {
	token: string;
	newPassword: string;
}) {
	await apiClient.post(endpoints.auth.resetPassword, input);
}

/** Requests a server-generated SMS verification code. */
export async function sendPhoneCode(phoneNumber: string) {
	try {
		await apiClient.post(endpoints.auth.sendCode, { phoneNumber });
	} catch (failure) {
		if (failure instanceof ApiClientError) {
			if (failure.status === 429) throw new Error("Too many code requests. Wait a few minutes or use email.");
			if (failure.status === 0 || failure.status >= 500) {
				throw new Error("Couldn’t request an SMS code. Try again or use email.");
			}
		}
		throw failure;
	}
}

/** Verifies the SMS code and receives a cookie-backed session. */
export async function verifyPhoneCode(input: {
	phoneNumber: string;
	code: string;
}) {
	try {
		const { data } = await apiClient.post<{ status: boolean; token: string | null }>(endpoints.auth.verifyCode, input);
		if (!data.status || !data.token) throw new Error("Couldn’t start a mobile sign-in session. Try again or use email.");
	} catch (failure) {
		if (failure instanceof ApiClientError) {
			if (failure.status === 429 || failure.code === "TOO_MANY_ATTEMPTS") {
				throw new Error("Too many attempts. Wait a few minutes or use email.");
			}
			if (failure.status === 0 || failure.status >= 500) {
				throw new Error("Couldn’t verify the SMS code. Try again or use email.");
			}
			if (failure.code === "INVALID_OTP") throw new Error("That code didn't match. Try again.");
			if (["OTP_EXPIRED", "OTP_NOT_FOUND"].includes(failure.code)) {
				throw new Error("The code is incorrect or expired. Check the code or request a new one.");
			}
		}
		throw failure;
	}
}

/** Loads the creator profile associated with the current session. */
export async function getProfile(signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<CreatorProfile | null>>(
			endpoints.profile,
			{ signal },
		)
	).data.data;
}

/** Saves validated creator details through the profile API. */
export async function saveProfile(profile: CreatorProfile) {
	return (
		await apiClient.put<ApiSuccess<CreatorProfile>>(
			endpoints.profile,
			profile,
		)
	).data.data;
}
