import type { Metadata } from "next";
import { AuthScreen } from "@/feature/auth/components/authScreen";

export const metadata: Metadata = { title: "Sign in or sign up" };

/** Opens creator onboarding. */
export default function AuthPage() {
  return <AuthScreen />;
}
