import type { Metadata } from "next";
import { AppProviders } from "@/components/appProviders";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
	title: { default: "Creators.app", template: "%s · Creators.app" },
	description: "Creator onboarding and bookings.",
	icons: { icon: "/design/brandMark.png" },
};

/** Wraps every route in the shared document and loads its typefaces. */
export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en">
			<body>
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}
