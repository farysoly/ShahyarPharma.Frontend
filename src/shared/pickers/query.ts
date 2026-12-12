export interface Paged<T> {
  readonly items: readonly T[];
  readonly total: number;
}

/** Prefix for all picker query keys so module invalidation can drop the cache. */
export const PICKER_KEY = ['picker'] as const;

/** Reference pickers (units, items, products, counterparties): five minutes. */
export const PICKER_STALE_MS = 5 * 60_000;

export function withQuery(
  path: string,
  params: Readonly<Record<string, string | number | boolean | undefined>>,
): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    q.set(key, String(value));
  }
  const qs = q.toString();
  return qs === '' ? path : `${path}?${qs}`;
}

export function codeName(code: string | null | undefined, name: string): string {
  return code === null || code === undefined || code === '' ? name : `${code} — ${name}`;
}

/** TanStack Query v5: disabled queries stay `isPending`; loading is only in-flight fetch. */
export function queryIsLoading(query: {
  readonly isPending: boolean;
  readonly isFetching: boolean;
}): boolean {
  return query.isPending && query.isFetching;
}
