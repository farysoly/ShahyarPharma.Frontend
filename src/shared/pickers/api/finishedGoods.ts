import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { PICKER_KEY, withQuery, type Paged } from '../query';

export interface PickerFgLot {
  readonly id: number;
  readonly number: string;
  readonly productId: number;
  readonly batchNumber: string | null;
  readonly expiryDate: string | null;
}

const FG_LOTS_KEY = [...PICKER_KEY, 'fg-lots'] as const;

/** @ui-hook */
export function usePickerFgLots(args: { search?: string; productId?: number }) {
  return useQuery({
    queryKey: [...FG_LOTS_KEY, args],
    queryFn: ({ signal }) =>
      http<Paged<PickerFgLot>>(
        withQuery('/v1/finished-goods/lots', {
          page: 1,
          pageSize: 100,
          sort: 'number',
          search: args.search,
          productId: args.productId,
        }),
        { signal },
      ),
    staleTime: 15_000,
  });
}
