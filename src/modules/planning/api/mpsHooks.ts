import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import { calculateMps, createMps, getMps, listMps, transitionMps, updateMpsLines } from './clients';
import { invalidatePlanningQueries } from '../invalidateQueries';
import { PLANNING_KEY } from '../queryKeys';
import type {
  CreateMpsVersionCommand,
  PlanningListMpsParams,
  StatusTransitionRequest,
  UpdateMpsLinesRequest,
} from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => invalidatePlanningQueries(queryClient);
}

/** @api-hook planning_listMps */
export function useMpsList(params: PlanningListMpsParams, options: { readonly enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'mps', 'list', params],
    queryFn: ({ signal }) => listMps(params, { signal }),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

/** @api-hook planning_getMps */
export function useMps(id: number | null) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'mps', 'one', id],
    queryFn: ({ signal }) => getMps(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook planning_createMps */
export function useCreateMps() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: CreateMpsVersionCommand) => createMps(body),
    onSettled: invalidate,
  });
}

/** @api-hook planning_calculateMps */
export function useCalculateMps() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string }) => calculateMps(v.id, planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook planning_updateMpsLines */
export function useUpdateMpsLines() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateMpsLinesRequest }) =>
      updateMpsLines(v.id, v.body, planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook planning_transitionMps */
export function useTransitionMps() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: StatusTransitionRequest }) =>
      transitionMps(v.id, v.body, planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
