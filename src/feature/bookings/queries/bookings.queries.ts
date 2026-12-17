"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthSessionQuery } from "@/feature/auth/queries/auth.queries";
import {
	cancelUpcomingBookings,
	createBrandCall,
	getAvailability,
	getBookings,
	getGuestBookingRequests,
	getPublicBooking,
	requestBooking,
	saveAvailability,
	updateBooking,
} from "../service/bookings.service";

const key = {
	list: ["bookings", "list"],
	availability: ["bookings", "availability"],
	guestRequests: ["bookings", "guest-requests"],
} as const;

/** Loads the current creator's bookings. */
export function useBookingsQuery(enabled = true) {
	const userId = useAuthSessionQuery().data?.user.id;
	return useQuery({
		queryKey: [...key.list, userId],
		queryFn: ({ signal }) => getBookings(signal),
		enabled: enabled && Boolean(userId),
	});
}

/** Loads versioned availability for the current creator. */
export function useAvailabilityQuery(enabled = true) {
	const userId = useAuthSessionQuery().data?.user.id;
	return useQuery({
		queryKey: [...key.availability, userId],
		queryFn: ({ signal }) => getAvailability(signal),
		enabled: enabled && Boolean(userId),
	});
}

/** Sends booking mutations and reconciles their results with the server list. */
export function useBookingMutations() {
	const client = useQueryClient();
	const userId = useAuthSessionQuery().data?.user.id;
	const invalidate = () => client.invalidateQueries({ queryKey: [...key.list, userId] });
	return {
		change: useMutation({
			mutationFn: updateBooking,
			onSuccess: invalidate,
			onError: invalidate,
		}),
		create: useMutation({
			mutationFn: createBrandCall,
			onSuccess: invalidate,
		}),
		cancelUpcoming: useMutation({
			mutationFn: cancelUpcomingBookings,
			onSuccess: invalidate,
		}),
	};
}

/** Saves an availability draft and refreshes scheduling consumers. */
export function useSaveAvailabilityMutation() {
	const client = useQueryClient();
	const userId = useAuthSessionQuery().data?.user.id;
	return useMutation({
		mutationFn: saveAvailability,
		onSuccess: (availability) =>
			client.setQueryData([...key.availability, userId], availability),
	});
}

/** Loads the public booking offering while leaving guest session data in its own cache. */
export function usePublicBookingQuery(username: string) {
	return useQuery({
		queryKey: ["bookings", "public", username],
		queryFn: ({ signal }) => getPublicBooking(username, signal),
	});
}

/** Keeps private request decisions scoped to the authenticated guest and creator. */
export function useGuestBookingRequestsQuery(username: string, userId: string | undefined) {
	return useQuery({
		queryKey: [...key.guestRequests, username, userId],
		queryFn: ({ signal }) => getGuestBookingRequests(username, signal),
		enabled: Boolean(userId),
	});
}

/** Submits one guest request and leaves slot acceptance to the creator. */
export function useRequestBookingMutation() {
	const client = useQueryClient();
	const userId = useAuthSessionQuery().data?.user.id;
	return useMutation({
		mutationFn: requestBooking,
		onSuccess: (_, { username }) => {
			void client.invalidateQueries({ queryKey: [...key.guestRequests, username, userId] });
		},
	});
}
