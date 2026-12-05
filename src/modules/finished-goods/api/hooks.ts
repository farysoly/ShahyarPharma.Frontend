export * from './deliveryHooks';
export * from './exitHooks';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getFgLot, listFgLots } from './clients';
import { FINISHED_GOODS_KEY } from '../queryKeys';
import type { FinishedGoodsListLotsParams } from './types';

/** @api-hook finished_goods_listLots */
export function useFgLots(params: FinishedGoodsListLotsParams) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'lots', 'list', params],
    queryFn: ({ signal }) => listFgLots(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook finished_goods_getLot */
export function useFgLot(id: number | null) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'lots', 'one', id],
    queryFn: ({ signal }) => getFgLot(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}
