import { endpoints } from "@/endpoints";
import { apiClient } from "@/service/apiClient.service";
import type { ApiSuccess, WebsiteSettings } from "@/types/api.types";

type WebsiteResponse = { username: string; settings: WebsiteSettings; bookingLinkPublished: boolean };

/** Reads the signed-in creator's persisted website preferences. */
export async function getWebsite(signal?: AbortSignal) {
  return (await apiClient.get<ApiSuccess<WebsiteResponse>>(endpoints.website, { signal })).data.data;
}

/** Persists the current website color and font preferences. */
export async function saveWebsite(settings: WebsiteSettings) {
  return (await apiClient.put<ApiSuccess<WebsiteResponse>>(endpoints.website, settings)).data.data;
}

/** Changes whether guests can open this creator's booking page. */
export async function publishBookingLink(published: boolean) {
  return (await apiClient.put<ApiSuccess<WebsiteResponse>>(endpoints.bookingLink, { published })).data.data;
}
