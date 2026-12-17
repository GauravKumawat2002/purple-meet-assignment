import { create } from "zustand";

type UpcomingCallNoticeState = {
  muted: { bookingId: string; stage: "soon" | "live"; until: number } | null;
  mute: (bookingId: string, stage: "soon" | "live", until: number) => void;
};

/** Keeps the current dismissal or reminder across workspace navigation in this browser tab. */
export const useUpcomingCallNoticeStore = create<UpcomingCallNoticeState>((set) => ({
  muted: null,
  mute: (bookingId, stage, until) => set({ muted: { bookingId, stage, until } }),
}));
