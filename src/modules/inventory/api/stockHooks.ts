import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inventoryIfMatch } from '../http-helpers';
import { getStockReport, listOpeningBalances, moveContainer, postOpeningBalance } from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  InventoryGetStockReportParams,
  InventoryListOpeningBalancesParams,
  MoveContainerRequest,
  PostOpeningBalanceRequest,
} from './types';

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_moveContainer */
export function useMoveContainer() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { lotId: number; rowVersion: string; body: MoveContainerRequest }) =>
      moveContainer(v.lotId, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_getStockReport */
export function useStockReport(params: InventoryGetStockReportParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'stock', params],
    queryFn: ({ signal }) => getStockReport(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_listOpeningBalances */
export function useOpeningBalances(params: InventoryListOpeningBalancesParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'opening', 'list', params],
    queryFn: ({ signal }) => listOpeningBalances(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_postOpeningBalance */
export function usePostOpeningBalance() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (body: PostOpeningBalanceRequest) => postOpeningBalance(body),
    onSettled: invalidate,
  });
}
