"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	getAuthCapabilities,
	getAuthSession,
	getProfile,
	saveProfile,
	signOut,
} from "../service/auth.service";

export const authQueryKeys = {
	capabilities: ["auth", "capabilities"],
	session: ["auth", "session"],
	profile: ["auth", "profile"],
} as const;

/** Loads the available sign-in methods without requiring a session. */
export function useAuthCapabilitiesQuery() {
	return useQuery({
		queryKey: authQueryKeys.capabilities,
		queryFn: ({ signal }) => getAuthCapabilities(signal),
	});
}

/** Loads the authenticated actor for route-level UI gating. */
export function useAuthSessionQuery() {
	return useQuery({
		queryKey: authQueryKeys.session,
		queryFn: ({ signal }) => getAuthSession(signal),
		staleTime: 0,
	});
}

/** Loads the actor's profile within the current browser query cache. */
export function useCreatorProfileQuery(enabled = true) {
	const userId = useAuthSessionQuery().data?.user.id;
	return useQuery({
		queryKey: [...authQueryKeys.profile, userId],
		queryFn: ({ signal }) => getProfile(signal),
		enabled: enabled && Boolean(userId),
	});
}

/** Completes the form's save flow before updating the profile used by route guards. */
export function useSaveCreatorProfileMutation(onComplete: () => void) {
	const client = useQueryClient();
	const userId = useAuthSessionQuery().data?.user.id;
	return useMutation({
		mutationFn: saveProfile,
		onSuccess: (profile) => {
			onComplete();
			client.setQueryData([...authQueryKeys.profile, userId], profile);
		},
	});
}

/** Signs out and clears data owned by the previous session. */
export function useSignOutMutation() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: signOut,
		onSuccess: () => client.clear(),
	});
}
