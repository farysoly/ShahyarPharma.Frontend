import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { PICKER_KEY, PICKER_STALE_MS, withQuery, type Paged } from '../query';

export interface PickerProduct {
  readonly itemId: number;
  readonly code: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

const PRODUCTS_KEY = [...PICKER_KEY, 'products'] as const;

/** @ui-hook */
export function usePickerProducts(search?: string) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerProduct>>(
        withQuery('/v1/master-data/products', {
          page: 1,
          pageSize: 100,
          isActive: true,
          sort: 'code',
          search,
        }),
        { signal },
      ),
    staleTime: PICKER_STALE_MS,
  });
}
