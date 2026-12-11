import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { finishedGoodsIfMatch } from '../http-helpers';
import { invalidateFinishedGoodsQueries } from '../invalidateQueries';
import { FINISHED_GOODS_KEY } from '../queryKeys';
import {
  createExitRequest,
  getExitRequest,
  listExitRequests,
  transitionExitRequest,
  updateExitRequest,
} from './clients';
import type {
  CreateExitRequestRequest,
  ExitRequestTransitionRequest,
  FinishedGoodsSearchExitRequestsParams,
  UpdateExitRequestRequest,
} from './types';

function useInvalidateFg() {
  const queryClient = useQueryClient();
  return () => invalidateFinishedGoodsQueries(queryClient);
}

/** @api-hook finished_goods_searchExitRequests */
export function useExitRequests(params: FinishedGoodsSearchExitRequestsParams) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'exit-requests', 'list', params],
    queryFn: ({ signal }) => listExitRequests(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook finished_goods_getExitRequest */
export function useExitRequest(id: number | null) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'exit-requests', 'one', id],
    queryFn: ({ signal }) => getExitRequest(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook finished_goods_createExitRequest */
export function useCreateExitRequest() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (body: CreateExitRequestRequest) => createExitRequest(body),
    onSettled: invalidate,
  });
}

/** @api-hook finished_goods_updateExitRequest */
export function useUpdateExitRequest() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateExitRequestRequest }) =>
      updateExitRequest(v.id, v.body, finishedGoodsIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook finished_goods_transitionExitRequest */
export function useTransitionExitRequest() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ExitRequestTransitionRequest }) =>
      transitionExitRequest(v.id, v.body, finishedGoodsIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
