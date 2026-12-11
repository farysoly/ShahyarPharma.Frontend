import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { openHtmlPrint } from '../../../shared/api';
import { getInventoryPrintIssueNoteUrl } from '../../../shared/api/generated/endpoints';
import { inventoryIfMatch } from '../http-helpers';
import {
  createMaterialRequestFromBatch,
  getFefoProposal,
  getMaterialRequest,
  listMaterialRequests,
  saveAllocations,
  transitionMaterialRequest,
} from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  InventoryListMaterialRequestsParams,
  SaveAllocationsRequest,
  TransitionMaterialRequestRequest,
} from './types';

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_listMaterialRequests */
export function useMaterialRequests(params: InventoryListMaterialRequestsParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'requests', 'list', params],
    queryFn: ({ signal }) => listMaterialRequests(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_getMaterialRequest */
export function useMaterialRequest(id: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'requests', 'one', id],
    queryFn: ({ signal }) => getMaterialRequest(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook inventory_createMaterialRequestFromBatch */
export function useCreateMaterialRequestFromBatch() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (batchId: number) => createMaterialRequestFromBatch(batchId),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_getFefoProposal */
export function useFefoProposal(id: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'requests', 'fefo', id],
    queryFn: ({ signal }) => getFefoProposal(id ?? 0, { signal }),
    enabled: id !== null,
    refetchOnWindowFocus: false,
    staleTime: 0,
    gcTime: 0,
  });
}

/** @api-hook inventory_saveAllocations */
export function useSaveAllocations() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: SaveAllocationsRequest }) =>
      saveAllocations(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_printIssueNote */
export function usePrintIssueNote() {
  return useMutation({
    mutationFn: (id: number) => openHtmlPrint(getInventoryPrintIssueNoteUrl(id)),
  });
}

/** @api-hook inventory_transitionMaterialRequest */
export function useTransitionMaterialRequest() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionMaterialRequestRequest }) =>
      transitionMaterialRequest(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
