import { AuthScreen } from "@/feature/auth/components/authScreen";

/** Starts the email signup path without revealing whether an account already exists. */
export default function AuthSignupPage() {
	return <AuthScreen preferSignUp />;
}
