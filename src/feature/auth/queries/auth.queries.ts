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
	return useQuery({
		queryKey: authQueryKeys.profile,
		queryFn: ({ signal }) => getProfile(signal),
		enabled,
	});
}

/** Saves the profile and updates consumers of its query. */
export function useSaveCreatorProfileMutation() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: saveProfile,
		onSuccess: (profile) =>
			client.setQueryData(authQueryKeys.profile, profile),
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
