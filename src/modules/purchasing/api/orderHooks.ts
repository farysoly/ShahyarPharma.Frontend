import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { purchasingIfMatch } from '../http-helpers';
import {
  createOrder,
  createOrderFromRequisition,
  getOrder,
  listOrders,
  printPurchaseOrder,
  transitionOrder,
  updateOrder,
} from './clients';
import { invalidatePurchasingQueries } from '../invalidateQueries';
import { PURCHASING_KEY } from '../queryKeys';
import type {
  CreatePurchaseOrderFromRequisitionRequest,
  CreatePurchaseOrderRequest,
  PurchasingListPurchaseOrdersParams,
  TransitionPurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
} from './types';

function useInvalidatePurchasing() {
  const queryClient = useQueryClient();
  return () => invalidatePurchasingQueries(queryClient);
}

/** @api-hook purchasing_listPurchaseOrders */
export function useOrders(params: PurchasingListPurchaseOrdersParams) {
  return useQuery({
    queryKey: [...PURCHASING_KEY, 'orders', 'list', params],
    queryFn: ({ signal }) => listOrders(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook purchasing_getPurchaseOrder */
export function useOrder(id: number | null) {
  return useQuery({
    queryKey: [...PURCHASING_KEY, 'orders', 'one', id],
    queryFn: ({ signal }) => getOrder(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook purchasing_createPurchaseOrder */
export function useCreateOrder() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (body: CreatePurchaseOrderRequest) => createOrder(body),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_createPurchaseOrderFromRequisition */
export function useCreateOrderFromRequisition() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { id: number; body: CreatePurchaseOrderFromRequisitionRequest }) =>
      createOrderFromRequisition(v.id, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_updatePurchaseOrder */
export function useUpdateOrder() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdatePurchaseOrderRequest }) =>
      updateOrder(v.id, v.body, purchasingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_transitionPurchaseOrder */
export function useTransitionOrder() {
  const invalidate = useInvalidatePurchasing();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionPurchaseOrderRequest }) =>
      transitionOrder(v.id, v.body, purchasingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook purchasing_printPurchaseOrder */
export function usePrintPurchaseOrder() {
  return useMutation({
    mutationFn: (id: number) => printPurchaseOrder(id),
  });
}
