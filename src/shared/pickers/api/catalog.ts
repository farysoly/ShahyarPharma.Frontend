import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

export interface PickerProduct {
  readonly itemId: number;
  readonly code: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

const PRODUCTS_KEY = ['picker', 'products'] as const;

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
    staleTime: 30_000,
  });
}
