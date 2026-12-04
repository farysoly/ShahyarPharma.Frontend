import { QueryClient } from '@tanstack/react-query';

import { isApiError } from '@shahyar/api';

/** One QueryClient for the app (F3): no retry on 4xx, a single retry on network/5xx; no refetch on focus for GMP forms. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) =>
          failureCount < 1 && !(isApiError(error) && error.status >= 400 && error.status < 500),
      },
      mutations: { retry: false },
    },
  });
}
