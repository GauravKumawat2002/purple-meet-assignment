"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { passwordSchema } from "@/feature/auth/schemas/auth.schema";
import { ApiClientError } from "@/service/apiClient.service";
import { resetPassword } from "../service/auth.service";

/** Uses the emailed one-time token to replace a password and clear cached identity. */
export function ResetPasswordForm({ token, signInPath }: { token: string; signInPath: string }) {
	const client = useQueryClient();
	const mutation = useMutation({
		mutationFn: resetPassword,
		onSuccess: () => client.clear(),
	});
	const [password, setPassword] = useState("");
	const [confirmation, setConfirmation] = useState("");
	const [complete, setComplete] = useState(false);
	const [expired, setExpired] = useState(!token);
	const [error, setError] = useState("");

	/** Validates confirmation before sending the server's one-time token. */
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (mutation.isPending || expired || complete) return;
		setError("");
		const value = passwordSchema.safeParse(password);
		if (!value.success || password !== confirmation) {
			setError(
				value.success
					? "The passwords don’t match."
					: "Use a password with 15–128 characters.",
			);
			return;
		}
		try {
			await mutation.mutateAsync({ token, newPassword: value.data });
			setPassword("");
			setConfirmation("");
			setComplete(true);
		} catch (failure) {
			if (failure instanceof ApiClientError && failure.code === "INVALID_TOKEN") {
				setExpired(true);
				setPassword("");
				setConfirmation("");
				return;
			}
			setError(
				failure instanceof Error
					? failure.message
					: "The reset link couldn’t be used.",
			);
		}
	}

	return (
		<main className="grid min-h-dvh place-items-center p-4">
			<section className="panel w-full max-w-[560px] p-8 sm:p-12">
				<h1 className="text-xl font-semibold">Reset your password</h1>
				{complete || expired ? (
					<div className="mt-4 grid gap-4">
						<p role="status" className="text-sm text-muted">
							{complete
								? "Your password has been changed."
								: "This reset link is missing or expired. Request a new link from sign in."}
						</p>
						<Link href={signInPath} className="button button-dark">
							Back to sign in
						</Link>
					</div>
				) : (
					<form
						className="mt-5 grid grid-cols-1 gap-4"
						onSubmit={(event) => void submit(event)}
					>
						<label className="grid gap-1 text-sm">
							New password
							<input
								type="password"
								autoComplete="new-password"
								className="field min-w-0"
								readOnly={mutation.isPending}
								aria-describedby="reset-requirements"
								maxLength={128}
								value={password}
								onChange={(event) => {
									setError("");
									setPassword(event.target.value);
								}}
								required
							/>
						</label>
						<p id="reset-requirements" className="-mt-2 text-xs text-muted">Use a password with 15–128 characters.</p>
						<label className="grid gap-1 text-sm">
							Confirm password
							<input
								type="password"
								autoComplete="new-password"
								className="field min-w-0"
								readOnly={mutation.isPending}
								maxLength={128}
								value={confirmation}
								onChange={(event) => {
									setError("");
									setConfirmation(event.target.value);
								}}
								required
							/>
						</label>
						{error && (
							<p role="alert" className="text-sm text-red-600">
								{error}
							</p>
						)}
						<button
							className="button button-dark"
							disabled={mutation.isPending}
						>
							{mutation.isPending
								? "Saving…"
								: "Set new password"}
						</button>
					</form>
				)}
			</section>
		</main>
	);
}
