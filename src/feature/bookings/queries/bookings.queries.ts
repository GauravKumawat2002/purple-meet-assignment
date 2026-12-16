"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	cancelUpcomingBookings,
	createBrandCall,
	getAvailability,
	getBookings,
	getPublicBooking,
	requestBooking,
	saveAvailability,
	updateBooking,
} from "../service/bookings.service";

const key = {
	list: ["bookings", "list"],
	availability: ["bookings", "availability"],
} as const;

/** Loads the current creator's bookings. */
export function useBookingsQuery(enabled = true) {
	return useQuery({
		queryKey: key.list,
		queryFn: ({ signal }) => getBookings(signal),
		enabled,
	});
}

/** Loads versioned availability for the current creator. */
export function useAvailabilityQuery(enabled = true) {
	return useQuery({
		queryKey: key.availability,
		queryFn: ({ signal }) => getAvailability(signal),
		enabled,
	});
}

/** Sends booking mutations and reconciles their results with the server list. */
export function useBookingMutations() {
	const client = useQueryClient();
	const invalidate = () => client.invalidateQueries({ queryKey: key.list });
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
	return useMutation({
		mutationFn: saveAvailability,
		onSuccess: (availability) =>
			client.setQueryData(key.availability, availability),
	});
}

/** Loads the public booking offering while leaving guest session data in its own cache. */
export function usePublicBookingQuery(username: string) {
	return useQuery({
		queryKey: ["bookings", "public", username],
		queryFn: ({ signal }) => getPublicBooking(username, signal),
	});
}

/** Submits one guest request and leaves slot acceptance to the creator. */
export function useRequestBookingMutation() {
	return useMutation({ mutationFn: requestBooking });
}
