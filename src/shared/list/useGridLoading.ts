import { queryIsLoading } from '../pickers';

/** DataGrid overlay only on the first in-flight fetch, not background invalidation. */
export function useGridLoading(query: {
  readonly isPending: boolean;
  readonly isFetching: boolean;
}): boolean {
  return queryIsLoading(query);
}
