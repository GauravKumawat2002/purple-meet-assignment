"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import { codeSchema } from "@/feature/auth/schemas/auth.schema";
import { sendPhoneCode, verifyPhoneCode } from "../service/auth.service";
import { AuthInlineError } from "./authInlineError";

type Props = { phone: string; onVerify: () => void; onBack: () => void; onUseEmail: () => void };

/** Renders the SMS challenge, resend countdown and email fallback. */
export function VerificationForm({ phone, onVerify, onBack, onUseEmail }: Props) {
	const [code, setCode] = useState("");
	const [seconds, setSeconds] = useState(30);
	const [resendAt, setResendAt] = useState(() => Date.now() + 30_000);
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);
	useEffect(() => {
		const timer = window.setInterval(() => {
			const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
			setSeconds(remaining);
			if (remaining === 0) window.clearInterval(timer);
		}, 250);
		return () => window.clearInterval(timer);
	}, [resendAt]);

	/** Verifies the submitted code with the identity API. */
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (pending || !codeSchema.safeParse(code).success) return;
		setError("");
		setPending(true);
		try {
			await verifyPhoneCode({ phoneNumber: phone, code });
			onVerify();
		} catch (failure) {
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t verify the code.",
			);
		} finally {
			setPending(false);
		}
	}

	/** Restarts the resend timer after the provider accepts a fresh delivery request. */
	async function resend() {
		if (pending || seconds > 0) return;
		setError("");
		setPending(true);
		try {
			await sendPhoneCode(phone);
			setResendAt(Date.now() + 30_000);
			setSeconds(30);
			setCode("");
			setError("");
		} catch (failure) {
			setError(
				failure instanceof Error
					? failure.message
					: "Couldn’t send a new code.",
			);
		} finally {
			setPending(false);
		}
	}

	return (
		<form
			className="grid gap-6 px-6 py-9 sm:px-12 sm:py-12"
			onSubmit={(event) => void submit(event)}
		>
			<button
				type="button"
				aria-label="Edit mobile number"
				className="justify-self-start"
				disabled={pending}
				onClick={onBack}
			>
				<DesignIcon name="back" />
			</button>
			<div>
				<h1
					id="auth-title"
					className="text-lg leading-7 font-medium text-label"
				>
					Enter verification code
				</h1>
				<p className="mt-1 text-muted">
					Enter the 6-digit SMS code for {phone}.
				</p>
			</div>
			<label className="relative block w-full">
				<span className="sr-only">Verification code</span>
				<input
					autoFocus
					autoComplete="one-time-code"
					inputMode="numeric"
					maxLength={6}
					value={code}
					aria-invalid={Boolean(error)}
					aria-describedby={error ? "verification-error" : undefined}
					readOnly={pending}
					className="absolute inset-0 h-full w-full opacity-0"
					onChange={(event) => {
						setCode(event.target.value.replace(/\D/g, ""));
						setError("");
					}}
				/>
				<span aria-hidden="true" className="flex justify-between gap-2">
					{[0, 1, 2, 3, 4, 5].map((index) => (
						<span
							key={index}
							className={
								"grid h-12 w-10 place-items-center sm:size-14 rounded-[8px] border text-xl " +
								(error
									? "border-red-500"
									: index === code.length
										? "border-ink"
										: "border-line")
							}
						>
							{code[index]}
						</span>
					))}
				</span>
			</label>
			{error && <AuthInlineError id="verification-error" message={error} />}
			<div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs leading-4 text-muted">
				<span>
					Didn&apos;t get a code?{" "}
					<button
						type="button"
						disabled={seconds > 0 || pending}
						className="font-medium text-label"
						onClick={() => void resend()}
					>
						{seconds
							? "Resend in 00:" + String(seconds).padStart(2, "0")
							: "Resend code"}
					</button>
				</span>
				<button type="button" disabled={pending} className="font-medium text-label underline" onClick={onUseEmail}>
					Use email instead
				</button>
			</div>
			<button
				className="button button-dark min-h-12 w-full justify-start rounded-[8px] px-6 text-base font-semibold"
				disabled={pending || code.length !== 6}
			>
				{pending ? "Please wait…" : "Verify code"}
			</button>
		</form>
	);
}
