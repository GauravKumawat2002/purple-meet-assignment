"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWebsite, publishBookingLink, saveWebsite } from "../service/website.service";

const websiteKey = ["website", "settings"] as const;

/** Loads website settings for the current creator. */
export function useWebsiteQuery(enabled: boolean) {
  return useQuery({ queryKey: websiteKey, queryFn: ({ signal }) => getWebsite(signal), enabled });
}

/** Saves settings and updates the related query cache. */
export function useSaveWebsiteMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: saveWebsite, onSuccess: (value) => client.setQueryData(websiteKey, value) });
}

/** Publishes or unpublishes the creator's booking link. */
export function useBookingPublicationMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: publishBookingLink, onSuccess: (value) => client.setQueryData(websiteKey, value) });
}
