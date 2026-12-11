import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { purchasingIfMatch } from '../http-helpers';
import {
  createRequisition,
  createRequisitionFromMrp,
  getRequisition,
  listRequisitions,
  transitionRequisition,
  updateRequisition,
} from './clients';
import { invalidatePurchasingQueries } from '../invalidateQueries';
import { PURCHASING_KEY } from '../queryKeys';
import type {
  CreatePurchaseRequisitionFromMrpRequest,
  CreatePurchaseRequisitionRequest,
  PurchasingListPurchaseRequisitionsParams,
  TransitionPurchaseRequisitionRequest,
  UpdatePurchaseRequisitionRequest,
} from './types';

function useInvalidatePurchasing() {
  const queryClient = useQueryClient();
  return () => invalidatePurchasingQueries(queryClient);
}

/** @api-hook purchasing_listPurchaseRequisitions */
export function useRequisitions(params: PurchasingListPurchaseRequisitionsParams) {
  return useQuery({
    queryKey: [...PURCHASING_KEY, 'requisitions', 'list', params],
    queryFn: ({ signal }) => listRequisitions(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook purchasing_getPurchaseRequisition */
export function useRequisition(id: number | null) {
  return useQuery({
    queryKey: [...PURCHASING_KEY, 'requisitions', 'one', id],
    queryFn: ({ signal }) => getRequisition(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook purchasing_createPurchaseRequisition */
export function useCreateRequisition() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (body: CreatePurchaseRequisitionRequest) => createRequisition(body),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_createPurchaseRequisitionFromMrp */
export function useCreateRequisitionFromMrp() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { runId: number; body: CreatePurchaseRequisitionFromMrpRequest }) =>
      createRequisitionFromMrp(v.runId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_updatePurchaseRequisition */
export function useUpdateRequisition() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdatePurchaseRequisitionRequest }) =>
      updateRequisition(v.id, v.body, purchasingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_transitionPurchaseRequisition */
export function useTransitionRequisition() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionPurchaseRequisitionRequest }) =>
      transitionRequisition(v.id, v.body, purchasingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
