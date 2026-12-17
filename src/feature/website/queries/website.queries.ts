"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthSessionQuery } from "@/feature/auth/queries/auth.queries";
import { getWebsite, publishBookingLink, saveWebsite } from "../service/website.service";

const websiteKey = ["website", "settings"] as const;

/** Loads website settings for the current creator. */
export function useWebsiteQuery(enabled: boolean) {
  const userId = useAuthSessionQuery().data?.user.id;
  return useQuery({ queryKey: [...websiteKey, userId], queryFn: ({ signal }) => getWebsite(signal), enabled: enabled && Boolean(userId) });
}

/** Saves settings and updates the related query cache. */
export function useSaveWebsiteMutation() {
  const client = useQueryClient();
  const userId = useAuthSessionQuery().data?.user.id;
  return useMutation({ mutationFn: saveWebsite, onSuccess: (value) => client.setQueryData([...websiteKey, userId], value) });
}

/** Publishes or unpublishes the creator's booking link. */
export function useBookingPublicationMutation() {
  const client = useQueryClient();
  const userId = useAuthSessionQuery().data?.user.id;
  return useMutation({
    mutationFn: publishBookingLink,
    onSuccess: async (value) => {
      client.setQueryData([...websiteKey, userId], value);
      await client.invalidateQueries({ queryKey: ["bookings", "public", value.username] });
    },
  });
}
