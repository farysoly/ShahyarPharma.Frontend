import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qualityControlIfMatch } from '../http-helpers';
import { createOos, getOos, getQcQueue, listOos, transitionOos } from './clients';
import { invalidateQcQueries } from '../invalidateQueries';
import { QC_KEY } from '../queryKeys';
import type {
  CreateOosRequest,
  QualityControlGetQueueParams,
  QualityControlListOosParams,
  TransitionOosRequest,
} from './types';

function useInvalidateQc() {
  const queryClient = useQueryClient();
  return () => {
    invalidateQcQueries(queryClient);
  };
}

/** @api-hook quality_control_getQueue */
export function useQcQueue(params: QualityControlGetQueueParams) {
  return useQuery({
    queryKey: [...QC_KEY, 'queue', params],
    queryFn: ({ signal }) => getQcQueue(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook quality_control_listOos */
export function useOosList(params: QualityControlListOosParams) {
  return useQuery({
    queryKey: [...QC_KEY, 'oos', 'list', params],
    queryFn: ({ signal }) => listOos(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook quality_control_getOos */
export function useOos(id: number | null) {
  return useQuery({
    queryKey: [...QC_KEY, 'oos', 'one', id],
    queryFn: ({ signal }) => getOos(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook quality_control_createOos */
export function useCreateOos() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (body: CreateOosRequest) => createOos(body),
    onSettled: invalidate,
  });
}

/** @api-hook quality_control_transitionOos */
export function useTransitionOos() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionOosRequest }) =>
      transitionOos(v.id, v.body, qualityControlIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
