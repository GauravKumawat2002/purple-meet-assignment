import { Suspense } from "react";
import { PublicBookingScreen } from "@/feature/bookings/components/publicBookingScreen";
import { usernameSchema } from "@/feature/auth/schemas/auth.schema";

/** Loads and validates the public booking link's username. */
async function PublicBookingRoute({
	params,
}: Pick<PageProps<"/book/[username]">, "params">) {
	const { username } = await params;
	const checked = usernameSchema.safeParse(username);
	if (!checked.success)
		return (
			<main className="p-8">
				<h1>This booking link is unavailable</h1>
			</main>
		);
	return <PublicBookingScreen username={checked.data} />;
}

/** Opens the creator's public booking page. */
export default function PublicBookingPage({
	params,
}: PageProps<"/book/[username]">) {
	return (
		<Suspense fallback={<p className="p-8">Loading booking page…</p>}>
			<PublicBookingRoute params={params} />
		</Suspense>
	);
}
