import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "@/feature/auth/components/authScreen";
import LoadingSignIn from "./loading";

export const metadata: Metadata = { title: "Sign in or sign up" };

/** Accepts an internal public booking path as a post-login destination. */
async function AuthRoute({
	searchParams,
}: Pick<PageProps<"/auth">, "searchParams">) {
	const { returnTo } = await searchParams;
	const safeReturn =
		typeof returnTo === "string" &&
		/^\/book\/[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$/.test(returnTo)
			? returnTo
			: undefined;
	return <AuthScreen returnTo={safeReturn} />;
}

/** Opens creator onboarding or guest sign-in on the landing frame. */
export default function AuthPage({ searchParams }: PageProps<"/auth">) {
	return (
		<Suspense fallback={<LoadingSignIn />}>
			<AuthRoute searchParams={searchParams} />
		</Suspense>
	);
}
