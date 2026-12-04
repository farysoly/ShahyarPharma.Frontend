import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { productionIfMatch } from '../http-helpers';
import {
  getProductionBatch,
  listProductionBatches,
  startProductionBatch,
  transitionProductionBatch,
} from './clients';
import { PRODUCTION_BATCHES_KEY, PRODUCTION_KEY } from '../queryKeys';
import type {
  ProductionListBatchesParams,
  StartProductionBatchRequest,
  TransitionProductionBatchRequest,
} from './types';

function useInvalidateProduction() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY });
}

/** @api-hook production_listBatches */
export function useProductionBatches(params: ProductionListBatchesParams) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'list', params],
    queryFn: ({ signal }) => listProductionBatches(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook production_getBatch */
export function useProductionBatch(id: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'one', id],
    queryFn: ({ signal }) => getProductionBatch(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook production_startBatch */
export function useStartProductionBatch() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { id: number; body: StartProductionBatchRequest }) => startProductionBatch(v.id, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook production_transitionBatch */
export function useTransitionProductionBatch() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionProductionBatchRequest }) =>
      transitionProductionBatch(v.id, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
