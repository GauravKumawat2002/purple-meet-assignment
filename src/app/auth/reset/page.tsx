import { Suspense } from "react";
import { ResetPasswordForm } from "@/feature/auth/components/resetPasswordForm";
import { bookingReturnPath } from "@/feature/auth/utils/bookingReturnPath.utils";
import LoadingPasswordRecovery from "./loading";

export const metadata = { referrer: "no-referrer" };

/** Reads the reset token from the recovery redirect. */
async function ResetRoute({
	searchParams,
}: Pick<PageProps<"/auth/reset">, "searchParams">) {
	const { token, returnTo } = await searchParams;
	const booking = bookingReturnPath(returnTo);
	const signInPath = booking ? "/auth?" + new URLSearchParams({ returnTo: booking }) : "/auth";
	return <ResetPasswordForm token={typeof token === "string" ? token : ""} signInPath={signInPath} />;
}

/** Opens the password recovery form with a request-scoped token. */
export default function ResetPasswordPage({
	searchParams,
}: PageProps<"/auth/reset">) {
	return (
		<Suspense fallback={<LoadingPasswordRecovery />}>
			<ResetRoute searchParams={searchParams} />
		</Suspense>
	);
}
