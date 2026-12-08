import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

export interface PickerItem {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly itemTypeCode?: string | null;
  readonly baseUnitId: number | null;
  readonly isActive: boolean;
}

const ITEMS_KEY = ['picker', 'items'] as const;

/** @ui-hook */
export function usePickerItems(args: { search?: string; itemTypeCode?: string }) {
  return useQuery({
    queryKey: [...ITEMS_KEY, args],
    queryFn: ({ signal }) =>
      http<Paged<PickerItem>>(
        withQuery('/v1/master-data/items', {
          page: 1,
          pageSize: 100,
          isActive: true,
          sort: 'code',
          search: args.search,
          itemTypeCode: args.itemTypeCode,
        }),
        { signal },
      ),
    staleTime: 30_000,
  });
}
