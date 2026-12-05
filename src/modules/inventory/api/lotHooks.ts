import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { openHtmlPrint } from '../../../shared/api';
import { getInventoryGetLotLabelUrl } from '../../../shared/api/generated/endpoints';
import { inventoryIfMatch } from '../http-helpers';
import { getLot, listLotContainers, listLots, listLotTransactions, transitionLot } from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  InventoryListLotsParams,
  InventoryListLotTransactionsParams,
  TransitionLotRequest,
} from './types';

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_listLots */
export function useLots(params: InventoryListLotsParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'lots', 'list', params],
    queryFn: ({ signal }) => listLots(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_getLot */
export function useLot(id: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'lots', 'one', id],
    queryFn: ({ signal }) => getLot(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook inventory_listLotContainers */
export function useLotContainers(id: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'lots', 'containers', id],
    queryFn: ({ signal }) => listLotContainers(id ?? 0, { signal }),
    enabled: id !== null,
  });
}

/** @api-hook inventory_listLotTransactions */
export function useLotTransactions(id: number | null, params: InventoryListLotTransactionsParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'lots', 'tx', id, params],
    queryFn: ({ signal }) => listLotTransactions(id ?? 0, params, { signal }),
    enabled: id !== null,
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_getLotLabel */
export function useLotLabel() {
  return useMutation({
    mutationFn: (v: { id: number; containerNo?: number }) =>
      openHtmlPrint(
        getInventoryGetLotLabelUrl(
          v.id,
          v.containerNo === undefined ? undefined : { containerNo: v.containerNo },
        ),
      ),
  });
}

/** @api-hook inventory_transitionLot */
export function useTransitionLot() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionLotRequest }) =>
      transitionLot(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
