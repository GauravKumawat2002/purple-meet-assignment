"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ApiClientError } from "@/service/apiClient.service";

/** Gives each rendered application its own server-state cache. */
export function AppProviders({ children }: { children: ReactNode }) {
	const [client] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: 30_000,
						retry: (count, error) =>
							count < 1 &&
							(!(error instanceof ApiClientError) ||
								error.status >= 500),
					},
					mutations: { retry: false },
				},
			}),
	);
	return (
		<QueryClientProvider client={client}>{children}</QueryClientProvider>
	);
}
