import { http } from '@shahyar/api';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { PICKER_KEY, PICKER_STALE_MS, withQuery, type Paged } from '../query';

export interface PickerItem {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly itemTypeCode?: string | null;
  readonly baseUnitId: number | null;
  readonly leadTimeDays?: number | null;
  readonly isActive: boolean;
}

const ITEMS_KEY = [...PICKER_KEY, 'items'] as const;

const itemUrl = (id: number) => `/v1/master-data/items/${String(id)}`;

// One item by id, cached like the other pickers (follow-up read after a choice).
/** @ui-hook */
export function usePickerItemLoader() {
  const queryClient = useQueryClient();
  return useCallback(
    (id: number): Promise<PickerItem> =>
      queryClient.query({
        queryKey: [...ITEMS_KEY, 'one', id],
        queryFn: ({ signal }) => http<PickerItem>(itemUrl(id), { signal }),
        staleTime: PICKER_STALE_MS,
      }),
    [queryClient],
  );
}

// Items by id (one cached request per id); disabled until `enabled`.
/** @ui-hook */
export function usePickerItemsByIds(ids: readonly number[], enabled: boolean) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: [...ITEMS_KEY, 'one', id],
      queryFn: ({ signal }: { signal: AbortSignal }) => http<PickerItem>(itemUrl(id), { signal }),
      staleTime: PICKER_STALE_MS,
      enabled,
    })),
  });
}

/** @ui-hook */
export function usePickerItems(args: { search?: string; itemTypeCodes?: readonly string[] }) {
  const typeCodes = args.itemTypeCodes;
  const keys = typeCodes === undefined || typeCodes.length === 0 ? [undefined] : [...typeCodes];
  const results = useQueries({
    queries: keys.map((itemTypeCode) => ({
      queryKey: [...ITEMS_KEY, { search: args.search ?? '', itemTypeCode: itemTypeCode ?? '' }],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        http<Paged<PickerItem>>(
          withQuery('/v1/master-data/items', {
            page: 1,
            pageSize: 100,
            isActive: true,
            sort: 'code',
            search: args.search,
            itemTypeCode,
          }),
          { signal },
        ),
      staleTime: PICKER_STALE_MS,
    })),
  });
  const seen = new Set<number>();
  const items: PickerItem[] = [];
  let total = 0;
  for (const result of results) {
    total += result.data?.total ?? 0;
    for (const item of result.data?.items ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }
  return {
    data: { items, total },
    isPending: results.some((result) => result.isPending),
    isFetching: results.some((result) => result.isFetching),
  };
}
