import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "@/feature/auth/components/authScreen";
import { bookingReturnPath } from "@/feature/auth/utils/bookingReturnPath.utils";
import LoadingSignIn from "./loading";

export const metadata: Metadata = { title: "Sign in or sign up" };

/** Accepts an internal public booking path as a post-login destination. */
async function AuthRoute({
	searchParams,
}: Pick<PageProps<"/auth">, "searchParams">) {
	const { returnTo, error, social } = await searchParams;
	const socialError = social === "retry" && typeof error === "string"
		? error === "access_denied" ? "cancelled" : "failed"
		: undefined;
	return (
		<AuthScreen
			returnTo={bookingReturnPath(returnTo)}
			socialError={socialError}
			googleStartFrom={social === "google" ? process.env.CREATORS_WEB_ORIGIN : undefined}
		/>
	);
}

/** Opens creator onboarding or guest sign-in on the landing frame. */
export default function AuthPage({ searchParams }: PageProps<"/auth">) {
	return (
		<Suspense fallback={<LoadingSignIn />}>
			<AuthRoute searchParams={searchParams} />
		</Suspense>
	);
}
