import { Suspense } from "react";
import { ResetPasswordForm } from "@/feature/auth/components/resetPasswordForm";
import LoadingPasswordRecovery from "./loading";

export const metadata = { referrer: "no-referrer" };

/** Reads the reset token from the recovery redirect. */
async function ResetRoute({
	searchParams,
}: Pick<PageProps<"/auth/reset">, "searchParams">) {
	const { token } = await searchParams;
	return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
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
