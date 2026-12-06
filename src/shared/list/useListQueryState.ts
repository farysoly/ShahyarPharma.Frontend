export function useListQueryState(
  query: {
    readonly isPending: boolean;
    readonly isError: boolean;
    readonly data?: { readonly total: number } | undefined;
  },
  hasFilters: boolean,
) {
  const total = query.data?.total ?? 0;
  return {
    total,
    isLoading: query.isPending,
    isEmpty: !query.isPending && !query.isError && total === 0 && !hasFilters,
    isFilteredEmpty: !query.isPending && total === 0 && hasFilters,
  };
}
