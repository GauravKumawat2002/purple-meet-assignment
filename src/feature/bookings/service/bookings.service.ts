import { endpoints } from "@/endpoints";
import { apiClient } from "@/service/apiClient.service";
import type {
	ApiSuccess,
	AvailabilityResponse,
	BookingAction,
	BookingSummary,
	BrandCall,
	FanBookingInput,
	GuestBookingRequest,
	PublicBookingPage,
} from "@/types/api.types";

/** Gets the current creator's persisted booking records. */
export async function getBookings(signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<BookingSummary[]>>(
			endpoints.bookings.list,
			{ signal },
		)
	).data.data;
}

/** Sends a versioned booking decision to the server. */
export async function updateBooking({
	id,
	action,
}: {
	id: string;
	action: BookingAction;
}) {
	return (
		await apiClient.patch<ApiSuccess<BookingSummary>>(
			endpoints.bookings.action(id),
			action,
		)
	).data.data;
}

/** Schedules a brand call on the creator's calendar. */
export async function createBrandCall(input: BrandCall) {
	return (
		await apiClient.post<ApiSuccess<BookingSummary>>(
			endpoints.bookings.list,
			input,
		)
	).data.data;
}

/** Cancels the current creator's future calls. */
export async function cancelUpcomingBookings() {
	return (
		await apiClient.post<ApiSuccess<{ count: number }>>(
			endpoints.bookings.cancelUpcoming,
			{},
		)
	).data.data;
}

/** Loads the authenticated creator's availability. */
export async function getAvailability(signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<AvailabilityResponse>>(
			endpoints.bookings.availability,
			{ signal },
		)
	).data.data;
}

/** Saves a versioned availability draft. */
export async function saveAvailability(input: AvailabilityResponse) {
	return (
		await apiClient.put<ApiSuccess<AvailabilityResponse>>(
			endpoints.bookings.availability,
			input,
		)
	).data.data;
}

/** Loads the public offer for the supplied, published creator username. */
export async function getPublicBooking(username: string, signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<PublicBookingPage>>(
			endpoints.publicBooking(username),
			{ signal },
		)
	).data.data;
}

/** Loads the guest's own requests from a specific creator's booking page. */
export async function getGuestBookingRequests(username: string, signal?: AbortSignal) {
	return (
		await apiClient.get<ApiSuccess<GuestBookingRequest[]>>(
			endpoints.guestBookingRequests(username),
			{ signal },
		)
	).data.data;
}

/** Requests a call through a creator's booking link for the signed-in guest. */
export async function requestBooking({
	username,
	booking,
}: {
	username: string;
	booking: FanBookingInput;
}) {
	return (
		await apiClient.post<ApiSuccess<BookingSummary>>(
			endpoints.publicBooking(username),
			booking,
		)
	).data.data;
}
