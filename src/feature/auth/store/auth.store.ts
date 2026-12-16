import { createStore } from "zustand/vanilla";

export type AuthStep =
	| "email"
	| "phone"
	| "signIn"
	| "signUp"
	| "verification"
	| "reset"
	| "inbox"
	| "verifyEmail"
	| "profile";

type AuthFlow = { step: AuthStep; moveTo: (step: AuthStep) => void };

/** Holds only ephemeral navigation state for one mounted auth flow. */
export function createAuthStore(initialStep: AuthStep = "email") {
	return createStore<AuthFlow>((set) => ({
		step: initialStep,
		moveTo: (step) => set({ step }),
	}));
}
