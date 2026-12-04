import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { receivingIfMatch } from '../http-helpers';
import { createGrn, getGrn, listGrns, postGrn, transitionGrn, updateGrn } from './clients';
import { INVENTORY_KEY, RECEIVING_KEY } from '../queryKeys';
import type {
  CreateGoodsReceiptRequest,
  ReceivingListGoodsReceiptsParams,
  TransitionGoodsReceiptRequest,
  UpdateGoodsReceiptRequest,
} from './types';

function useInvalidateReceiving() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: RECEIVING_KEY });
    void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  };
}

/** @api-hook receiving_listGoodsReceipts */
export function useGrns(params: ReceivingListGoodsReceiptsParams) {
  return useQuery({
    queryKey: [...RECEIVING_KEY, 'grns', 'list', params],
    queryFn: ({ signal }) => listGrns(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook receiving_getGoodsReceipt */
export function useGrn(id: number | null) {
  return useQuery({
    queryKey: [...RECEIVING_KEY, 'grns', 'one', id],
    queryFn: ({ signal }) => getGrn(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook receiving_createGoodsReceipt */
export function useCreateGrn() {
  const invalidate = useInvalidateReceiving();
  return useMutation({
    mutationFn: (body: CreateGoodsReceiptRequest) => createGrn(body),
    onSettled: invalidate,
  });
}

/** @api-hook receiving_updateGoodsReceipt */
export function useUpdateGrn() {
  const invalidate = useInvalidateReceiving();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateGoodsReceiptRequest }) =>
      updateGrn(v.id, v.body, receivingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook receiving_postGoodsReceipt */
export function usePostGrn() {
  const invalidate = useInvalidateReceiving();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string }) => postGrn(v.id, receivingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook receiving_transitionGoodsReceipt */
export function useTransitionGrn() {
  const invalidate = useInvalidateReceiving();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionGoodsReceiptRequest }) =>
      transitionGrn(v.id, v.body, receivingIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
