import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { listStockouts, setStockoutOverride } from './clients';
import { PLANNING_KEY } from '../queryKeys';
import type { PlanningListStockoutsParams, SetStockoutOverrideCommand } from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
}

/** @api-hook planning_listStockouts */
export function useStockouts(
  params: PlanningListStockoutsParams,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'stockouts', params],
    queryFn: ({ signal }) => listStockouts(params, { signal }),
    enabled: options.enabled ?? true,
  });
}

/** @api-hook planning_setStockoutOverride */
export function useSetStockoutOverride() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: SetStockoutOverrideCommand) => setStockoutOverride(body),
    onSettled: invalidate,
  });
}
