import { AuthScreen } from "@/feature/auth/components/authScreen";

/** Opens the authenticated creator profile step after sign-in or verification. */
export default function AuthProfilePage() {
	return <AuthScreen initialStep="profile" />;
}
