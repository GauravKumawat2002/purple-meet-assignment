import { endpoints } from "@/endpoints";
import { apiClient } from "@/service/apiClient.service";
import type {
	ApiSuccess,
	AuthCapabilities,
	CreatorProfile,
} from "@/types/api.types";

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

/** Ends the active server session. */
export async function signOut() {
	await apiClient.post(endpoints.auth.signOut, {});
}

/** Starts a configured provider's OAuth redirect. */
export async function startSocialSignIn(provider: "google" | "apple", callbackURL = "/auth/profile") {
	const { data } = await apiClient.post<{ url: string }>(
		endpoints.auth.social,
		{ provider, callbackURL, disableRedirect: true },
	);
	const url = new URL(data.url, window.location.origin);
	if (
		![
			window.location.origin,
			"https://accounts.google.com",
			"https://appleid.apple.com",
		].includes(url.origin)
	) {
		throw new Error("The sign-in redirect could not be verified.");
	}
	window.location.assign(url.href);
}

/** Requests a password reset without revealing whether an account exists. */
export async function requestPasswordReset(email: string) {
	await apiClient.post(endpoints.auth.requestReset, {
		email,
		redirectTo: "/auth/reset",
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
	await apiClient.post(endpoints.auth.sendCode, { phoneNumber });
}

/** Verifies the SMS code and receives a cookie-backed session. */
export async function verifyPhoneCode(input: {
	phoneNumber: string;
	code: string;
}) {
	await apiClient.post(endpoints.auth.verifyCode, input);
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
