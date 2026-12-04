import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import { listPlanningParameters, setPlanningParameter } from './clients';
import { PLANNING_KEY } from '../queryKeys';
import type { SetPlanningParameterCommand } from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
}

/** @api-hook planning_listParameters */
export function usePlanningParameters() {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'parameters'],
    queryFn: ({ signal }) => listPlanningParameters({ signal }),
  });
}

/** @api-hook planning_setParameter */
export function useSetPlanningParameter() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { rowVersion?: string; body: SetPlanningParameterCommand }) =>
      setPlanningParameter(v.body, v.rowVersion === undefined ? undefined : planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
