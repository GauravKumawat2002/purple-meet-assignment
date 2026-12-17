"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import {
	useAuthSessionQuery,
	useCreatorProfileQuery,
} from "../queries/auth.queries";
import { CreatorAccessSkeleton } from "./skeletons/creatorAccess.skeleton";

/** Gates creator screens on the current server session and completed profile. */
export function CreatorAccess({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
	const session = useAuthSessionQuery();
	const profile = useCreatorProfileQuery(Boolean(session.data?.user));
	if (session.isPending || (session.data?.user && profile.isPending))
		return <CreatorAccessSkeleton>{fallback}</CreatorAccessSkeleton>;
	if (session.isError || (session.data?.user && profile.isError))
		return (
			<p className="p-8" role="alert">
				Couldn’t load your workspace. Refresh and try again.
			</p>
		);
	if (!session.data?.user)
		return (
			<main className="grid min-h-dvh place-items-center p-4">
				<section className="panel grid w-full max-w-[430px] gap-4 p-8">
					<h1 className="text-xl font-semibold">
						Sign in to your workspace
					</h1>
					<Link className="button button-dark" href="/auth">
						Sign in
					</Link>
				</section>
			</main>
		);
	if (!profile.data)
		return (
			<main className="grid min-h-dvh place-items-center p-4">
				<section className="panel grid w-full max-w-[430px] gap-4 p-8">
					<h1 className="text-xl font-semibold">
						Complete your creator profile
					</h1>
					<Link className="button button-dark" href="/auth/profile">
						Continue
					</Link>
				</section>
			</main>
		);
	return <Fragment key={session.data.user.id}>{children}</Fragment>;
}
