"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import { demoAccount } from "../data/authDemo.data";

type Props = { phone: string; onVerify: () => void; onBack: () => void };

/** Renders the six-digit demo verification form and its resend countdown. */
export function VerificationForm({ phone, onVerify, onBack }: Props) {
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(30);
  const [error, setError] = useState("");
  useEffect(() => {
    if (seconds === 0) return;
    const timer = window.setTimeout(() => setSeconds((remaining) => remaining - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  /** Validates the entered code against the local demo code. */
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code === demoAccount.code) onVerify();
    else setError("Incorrect code. Please try again.");
  }

  return (
    <form className="grid gap-6 px-6 py-9 sm:px-12 sm:py-12" onSubmit={submit}>
      <button type="button" aria-label="Edit mobile number" className="justify-self-start" onClick={onBack}><DesignIcon name="back" /></button>
      <div>
        <h1 id="auth-title" className="text-lg leading-7 font-medium text-label">Enter verification code</h1>
        <p className="mt-1 text-muted">We sent a 6-digit code to {phone}.</p>
      </div>
      <label className="relative block w-full">
        <span className="sr-only">Verification code</span>
        <input autoFocus autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={code} aria-invalid={Boolean(error)} className="absolute inset-0 h-full w-full opacity-0" onChange={(event) => { setCode(event.target.value.replace(/\D/g, "")); setError(""); }} />
        <span aria-hidden="true" className="flex justify-between gap-2">
          {[0, 1, 2, 3, 4, 5].map((index) => <span key={index} className={"grid h-12 w-10 place-items-center sm:size-14 rounded-[8px] border text-xl " + (error ? "border-red-500" : index === code.length ? "border-ink" : "border-line")}>{code[index]}</span>)}
        </span>
      </label>
      {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
      <div className="text-center text-xs text-muted">Didn&apos;t get a code? <button type="button" disabled={seconds > 0} className="font-medium text-label" onClick={() => { setSeconds(30); setCode(""); setError(""); }}>{seconds ? "Resend in 00:" + String(seconds).padStart(2, "0") : "Resend code"}</button></div>
      <button className="button button-dark min-h-12 w-full justify-start rounded-[8px] px-6 text-base font-semibold" disabled={code.length !== 6}>Verify code</button>
    </form>
  );
}
