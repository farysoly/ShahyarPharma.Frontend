import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mrpIfMatch } from '../http-helpers';
import { invalidateMrpQueries } from '../invalidateQueries';
import { MRP_KEY } from '../queryKeys';
import { executeMrpRun, getMrpRun, getMrpRunResults, listMrpRuns, transitionMrpRun } from './clients';
import type {
  ExecuteMrpRunRequest,
  MrpGetMrpRunResultsParams,
  MrpListMrpRunsParams,
  TransitionMrpRunRequest,
} from './types';

function useInvalidateMrp() {
  const queryClient = useQueryClient();
  return () => invalidateMrpQueries(queryClient);
}

/** @api-hook mrp_listMrpRuns */
export function useMrpRuns(params: MrpListMrpRunsParams) {
  return useQuery({
    queryKey: [...MRP_KEY, 'runs', 'list', params],
    queryFn: ({ signal }) => listMrpRuns(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook mrp_getMrpRun */
export function useMrpRun(id: number | null) {
  return useQuery({
    queryKey: [...MRP_KEY, 'runs', 'one', id],
    queryFn: ({ signal }) => getMrpRun(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook mrp_getMrpRunResults */
export function useMrpRunResults(runId: number | null, params: MrpGetMrpRunResultsParams) {
  return useQuery({
    queryKey: [...MRP_KEY, 'runs', 'results', runId, params],
    queryFn: ({ signal }) => getMrpRunResults(runId ?? 0, params, { signal }),
    enabled: runId !== null,
    placeholderData: keepPreviousData,
  });
}

/** @api-hook mrp_executeMrpRun */
export function useExecuteMrpRun() {
  const invalidate = useInvalidateMrp();
  return useMutation({
    mutationFn: (body: ExecuteMrpRunRequest) => executeMrpRun(body),
    onSettled: invalidate,
  });
}

/** @api-hook mrp_transitionMrpRun */
export function useTransitionMrpRun() {
  const invalidate = useInvalidateMrp();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionMrpRunRequest }) =>
      transitionMrpRun(v.id, v.body, mrpIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
