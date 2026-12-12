import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { deleteDemandSignal, listDemandSignals, upsertDemandSignal } from './clients';
import { invalidatePlanningQueries } from '../invalidateQueries';
import { PLANNING_KEY } from '../queryKeys';
import type { PlanningListDemandSignalsParams, UpsertDemandSignalCommand } from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => invalidatePlanningQueries(queryClient);
}

/** @api-hook planning_listDemandSignals */
export function useDemandSignals(params: PlanningListDemandSignalsParams = {}) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'demand-signals', params],
    queryFn: ({ signal }) => listDemandSignals(params, { signal }),
  });
}

/** @api-hook planning_upsertDemandSignal */
export function useUpsertDemandSignal() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: UpsertDemandSignalCommand) => upsertDemandSignal(body),
    onSettled: invalidate,
  });
}

/** @api-hook planning_deleteDemandSignal */
export function useDeleteDemandSignal() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (id: number) => deleteDemandSignal(id),
    onSettled: invalidate,
  });
}
