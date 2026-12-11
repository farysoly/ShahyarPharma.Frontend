import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import { listMpsPlannedBatches, listPlannedBatches, transitionPlannedBatch } from './clients';
import { invalidatePlanningQueries } from '../invalidateQueries';
import { PLANNING_KEY } from '../queryKeys';
import type {
  PlanningListMpsPlannedBatchesParams,
  PlanningListPlannedBatchesParams,
  StatusTransitionRequest,
} from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => invalidatePlanningQueries(queryClient);
}

/** @api-hook planning_listPlannedBatches */
export function usePlannedBatches(params: PlanningListPlannedBatchesParams) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'planned-batches', 'list', params],
    queryFn: ({ signal }) => listPlannedBatches(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook planning_listMpsPlannedBatches */
export function useMpsPlannedBatches(mpsId: number | null, params: PlanningListMpsPlannedBatchesParams) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'mps', 'planned-batches', mpsId, params],
    queryFn: ({ signal }) => listMpsPlannedBatches(mpsId ?? 0, params, { signal }),
    enabled: mpsId !== null,
    placeholderData: keepPreviousData,
  });
}

/** @api-hook planning_transitionPlannedBatch */
export function useTransitionPlannedBatch() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: StatusTransitionRequest }) =>
      transitionPlannedBatch(v.id, v.body, planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
