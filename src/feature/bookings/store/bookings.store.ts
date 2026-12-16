import { createStore } from "zustand/vanilla";

type BookingsUi = {
	menu: string;
	setMenu: (bookingId: string) => void;
};

/** Creates the per-screen booking menu store without keeping server data in Zustand. */
export function createBookingsStore() {
	return createStore<BookingsUi>((set) => ({
		menu: "",
		setMenu: (menu) => set({ menu }),
	}));
}
