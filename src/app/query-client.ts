import { QueryCache, QueryClient } from '@tanstack/react-query';

import { isApiError } from '@shahyar/api';

/** One QueryClient for the app (F3): no retry on 4xx, a single retry on network/5xx; no refetch on focus for GMP forms. */
export function createQueryClient(): QueryClient {
  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (isApiError(error) && error.status === 401) void client.cancelQueries();
      },
    }),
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
  return client;
}
