import { AuthScreen } from "@/feature/auth/components/authScreen";

/** Opens the profile editor from the creator's account menu. */
export default function EditProfilePage() {
	return <AuthScreen initialStep="profile" editProfile />;
}
