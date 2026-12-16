"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import { SurfaceDialog } from "@/components/surfaceDialog";
import { writeStorage } from "@/utils/writeStorage.utils";
import { HomeScreen } from "@/feature/home/components/homeScreen";
import { creatorProfileKey, demoAccount, type CreatorProfile } from "../data/authDemo.data";
import { CreatorProfileForm } from "./creatorProfileForm";
import { VerificationForm } from "./verificationForm";

type Step = "email" | "phone" | "signIn" | "signUp" | "verification" | "reset" | "inbox" | "profile";

/** Runs the creator onboarding and account recovery states over the landing frame. */
export function AuthScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("+91");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  /** Resets transient input and moves to a new onboarding step. */
  function move(next: Step) {
    setError("");
    setPassword("");
    setShowPassword(false);
    setStep(next);
  }

  /** Validates the selected account path and advances the local prototype. */
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }
      move(email.trim().toLowerCase() === demoAccount.email ? "signIn" : "signUp");
    }
    if (step === "phone") {
      if (phone.replace(/\D/g, "").length < 7) {
        setError("Please enter a valid mobile number.");
        return;
      }
      move("verification");
    }
    if (step === "signIn") {
      if (password === demoAccount.password) move("profile");
      else setError("Incorrect password. Please try again.");
    }
    if (step === "signUp") {
      if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password) || !/[^\w\s]/.test(password)) {
        setError("Use 8+ characters with a mix of letters, numbers & symbols.");
        return;
      }
      move("profile");
    }
    if (step === "reset") move("inbox");
    if (step === "inbox") move("signIn");
  }

  /** Saves the non-sensitive profile values and opens website customization. */
  function finish(profile: CreatorProfile) {
    writeStorage(creatorProfileKey, profile);
    router.push("/website");
  }

  const isIdentityStep = step === "email" || step === "phone";
  const isRecovery = step === "reset" || step === "inbox";
  const isPassword = step === "signIn" || step === "signUp";
  const socialOptions = ["Google", "Apple"] as const;
  const submitLabel = { signIn: "Sign in", signUp: "Create account", reset: "Send reset link", inbox: "Back to sign in", email: "Continue", phone: "Send verification code" };
  const headings = { signIn: "Enter your password", signUp: "Create a password", reset: "Reset your password", inbox: "Check your inbox", email: "Welcome to Creators.app", phone: "Welcome to Creators.app" };
  const descriptions = { signIn: "Welcome back! Enter your password to continue.", signUp: "You're creating a new Creators.app account.", reset: "We'll send a reset link to the email above.", inbox: "We've sent a password reset link to " + email + ".", email: "Please sign in or sign up below.", phone: "Please sign in or sign up below." };

  return (
    <div className="fixed inset-0 overflow-hidden bg-paper">
      <div className={"pointer-events-none -translate-y-[26px] " + (isIdentityStep ? "opacity-45 blur-[2px]" : "opacity-60 blur-[8px]")}><HomeScreen isBackdrop /></div>
      <SurfaceDialog titleId="auth-title" maxWidth={step === "profile" ? 440 : 560} className={"auth-dialog border border-line shadow-[0_6px_15px_#18171d1a] " + (step === "profile" ? "auth-profile-dialog sm:translate-y-[43px]" : "") + (isRecovery ? " sm:-translate-y-[36px]" : "")} onClose={() => router.push("/")}>
        {step === "profile" ? <CreatorProfileForm onComplete={finish} /> : step === "verification" ? (
          <VerificationForm phone={country + " " + phone} onVerify={() => move("profile")} onBack={() => move("phone")} />
        ) : (
          <>
            <form noValidate onSubmit={submit} className={"grid gap-6 px-6 py-8 sm:px-12 " + (isIdentityStep ? "sm:pt-12 " + (step === "email" ? "sm:pb-8" : "sm:pb-12") : "sm:py-12")}>
              {!isIdentityStep && <>
                <button type="button" aria-label="Back" className="justify-self-start" onClick={() => move(isRecovery ? "signIn" : "email")}><DesignIcon name="back" /></button>
                <div className="flex min-h-14 max-w-full items-center justify-between gap-5 rounded-[8px] bg-[#f1f0ec] px-4 py-2 text-label">
                  <span className="truncate">{email}</span><button type="button" className="shrink-0 font-semibold" onClick={() => move("email")}>Edit</button>
                </div>
              </>}
              <div className={isIdentityStep ? "grid justify-items-center text-center" : ""}>
                {isIdentityStep && <Image src="/design/brandMark.png" alt="" width={72} height={72} className="mb-6 rounded-full" />}
                <h1 id="auth-title" className={(isIdentityStep ? "text-xl font-semibold" : "text-lg font-medium") + " leading-7 text-label"}>{headings[step]}</h1>
                <p className="mt-1 leading-6 text-muted">{descriptions[step]}</p>
              </div>
              {isIdentityStep && (
                <>
                  <div className="flex items-center justify-between gap-2 text-base text-label">
                    <label htmlFor="identifier" className="font-semibold">{step === "email" ? "Email" : "Mobile number"}</label>
                    <button type="button" className="inline-flex items-center gap-1.5 font-semibold text-muted" onClick={() => move(step === "email" ? "phone" : "email")}><DesignIcon name="phone" />{step === "email" ? "Use Mobile Number" : "Use Email"}</button>
                  </div>
                  {step === "email" ? <input id="identifier" type="email" autoComplete="email" placeholder="Enter your email" className="field" value={email} aria-invalid={Boolean(error)} aria-describedby={error ? "auth-error" : undefined} onChange={(event) => { setEmail(event.target.value); setError(""); }} /> : (
                    <div className="flex gap-2">
                      <select aria-label="Country calling code" value={country} onChange={(event) => setCountry(event.target.value)} className="field w-auto"><option>+91</option><option>+1</option><option>+44</option><option>+81</option></select>
                      <input id="identifier" type="tel" autoComplete="tel-national" placeholder="Enter your mobile number" className="field min-w-0" value={phone} aria-invalid={Boolean(error)} aria-describedby={error ? "auth-error" : undefined} onChange={(event) => { setPhone(event.target.value); setError(""); }} />
                    </div>
                  )}
                </>
              )}
              {isPassword && (
                <div className="grid gap-2">
                  <div className="relative">
                    <label className="sr-only" htmlFor="password">Password</label>
                    <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} autoComplete={step === "signUp" ? "new-password" : "current-password"} placeholder="Enter your password" className="field pr-12" aria-invalid={Boolean(error)} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute top-1/2 right-4 -translate-y-1/2 text-muted"><DesignIcon name="eye" size={20} className={showPassword ? "opacity-50" : ""} /></button>
                  </div>
                  {step === "signIn" ? <button type="button" className="justify-self-end text-base font-semibold text-ink" onClick={() => move("reset")}>Forgot password?</button> : !error && <p className="text-xs text-subtle">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
                </div>
              )}
              {error && <p id="auth-error" role="alert" className="-mt-3 text-sm text-red-600">{error}</p>}
              <button className="button button-dark min-h-12 w-full justify-start rounded-[8px] px-6 text-base font-semibold" disabled={(step === "email" && !email.trim()) || (step === "phone" && !phone.trim()) || (isPassword && !password)}>{submitLabel[step]}</button>
              {step === "inbox" && <button type="button" className="text-left text-xs text-muted" onClick={() => move("reset")}>Didn&apos;t get it? <span className="font-semibold underline">Resend link</span></button>}
            </form>
            {step === "email" && <div className="grid gap-3 border-t border-line px-6 pt-8 pb-10 sm:px-12 sm:pb-12">
              {socialOptions.map((provider) => <button key={provider} type="button" className="button min-h-[42px] rounded-[12px] bg-[#fafaf8] text-base text-label" onClick={() => move("profile")}><DesignIcon name={provider.toLowerCase()} size={20} />Sign in with {provider}</button>)}
            </div>}
          </>
        )}
      </SurfaceDialog>
    </div>
  );
}
