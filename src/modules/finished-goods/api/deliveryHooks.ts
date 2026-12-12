import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { openHtmlPrint } from '../../../shared/api';
import { getFinishedGoodsPrintDeliveryNoteUrl } from '../../../shared/api/generated/endpoints';
import { finishedGoodsIfMatch } from '../http-helpers';
import { invalidateFinishedGoodsQueries } from '../invalidateQueries';
import { FINISHED_GOODS_KEY } from '../queryKeys';
import {
  allocateDeliveryNote,
  createDeliveryNote,
  getDeliveryNote,
  listDeliveryNotes,
  postDeliveryNote,
  saveDeliveryNoteLines,
} from './clients';
import type {
  AllocateDeliveryNoteRequest,
  CreateDeliveryNoteRequest,
  FinishedGoodsSearchDeliveryNotesParams,
  PostDeliveryNoteRequest,
  SaveDeliveryNoteLinesRequest,
} from './types';

function useInvalidateFg() {
  const queryClient = useQueryClient();
  return () => invalidateFinishedGoodsQueries(queryClient);
}

/** @api-hook finished_goods_searchDeliveryNotes */
export function useDeliveryNotes(params: FinishedGoodsSearchDeliveryNotesParams) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'delivery-notes', 'list', params],
    queryFn: ({ signal }) => listDeliveryNotes(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook finished_goods_getDeliveryNote */
export function useDeliveryNote(id: number | null) {
  return useQuery({
    queryKey: [...FINISHED_GOODS_KEY, 'delivery-notes', 'one', id],
    queryFn: ({ signal }) => getDeliveryNote(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook finished_goods_createDeliveryNote */
export function useCreateDeliveryNote() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (body: CreateDeliveryNoteRequest) => createDeliveryNote(body),
    onSettled: invalidate,
  });
}

/** @api-hook finished_goods_allocateDeliveryNote */
export function useAllocateDeliveryNote() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (v: { id: number; body: AllocateDeliveryNoteRequest }) => allocateDeliveryNote(v.id, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook finished_goods_saveDeliveryNoteLines */
export function useSaveDeliveryNoteLines() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: SaveDeliveryNoteLinesRequest }) =>
      saveDeliveryNoteLines(v.id, v.body, finishedGoodsIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook finished_goods_printDeliveryNote */
export function usePrintDeliveryNote() {
  return useMutation({
    mutationFn: (id: number) => openHtmlPrint(getFinishedGoodsPrintDeliveryNoteUrl(id)),
  });
}

/** @api-hook finished_goods_postDeliveryNote */
export function usePostDeliveryNote() {
  const invalidate = useInvalidateFg();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: PostDeliveryNoteRequest }) =>
      postDeliveryNote(v.id, v.body, finishedGoodsIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
