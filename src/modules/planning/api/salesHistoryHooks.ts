import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import { getSalesHistory, upsertSalesHistory } from './clients';
import { PLANNING_KEY } from '../queryKeys';
import type { PlanningGetSalesHistoryParams, UpsertSalesHistoryCommand } from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
}

/** @api-hook planning_getSalesHistory */
export function useSalesHistory(
  params: PlanningGetSalesHistoryParams,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'sales-history', params],
    queryFn: ({ signal }) => getSalesHistory(params, { signal }),
    enabled: options.enabled ?? true,
  });
}

/** @api-hook planning_upsertSalesHistory */
export function useUpsertSalesHistory() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { rowVersion?: string; body: UpsertSalesHistoryCommand }) =>
      upsertSalesHistory(v.body, v.rowVersion === undefined ? undefined : planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
