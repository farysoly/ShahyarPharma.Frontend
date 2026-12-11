import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inventoryIfMatch } from '../http-helpers';
import { openHtmlPrint } from '../../../shared/api';
import {
  getInventoryPrintDispensingLabelUrl,
  getInventoryPrintReturnLabelUrl,
} from '../../../shared/api/generated/endpoints';
import {
  createDispenseRecord,
  getDispenseSettings,
  listDispenseRecords,
  rejectDispenseRecord,
  returnDispenseSurplus,
  updateDispenseSettings,
  verifyDispenseRecord,
} from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  CreateDispenseRecordRequest,
  InventoryListDispenseRecordsParams,
  UpdateDispenseSettingsRequest,
  VerifyDispenseRecordRequest,
} from './types';

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_listDispenseRecords */
export function useDispenseRecords(params: InventoryListDispenseRecordsParams, enabled = true) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'dispense', 'list', params],
    queryFn: ({ signal }) => listDispenseRecords(params, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** @api-hook inventory_createDispenseRecord */
export function useCreateDispenseRecord() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (body: CreateDispenseRecordRequest) => createDispenseRecord(body),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_getDispenseSettings */
export function useDispenseSettings() {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'dispense-settings'],
    queryFn: ({ signal }) => getDispenseSettings({ signal }),
    staleTime: 0,
  });
}

/** @api-hook inventory_updateDispenseSettings */
export function useUpdateDispenseSettings() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { rowVersion: string; body: UpdateDispenseSettingsRequest }) =>
      updateDispenseSettings(v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_verifyDispenseRecord */
export function useVerifyDispenseRecord() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: VerifyDispenseRecordRequest }) =>
      verifyDispenseRecord(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INVENTORY_KEY }),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_rejectDispenseRecord */
export function useRejectDispenseRecord() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; reason: string }) =>
      rejectDispenseRecord(v.id, { reason: v.reason }, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_returnDispenseSurplus */
export function useReturnDispenseSurplus() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; qty: string; changeReason: string }) =>
      returnDispenseSurplus(
        v.id,
        { qty: v.qty, changeReason: v.changeReason },
        inventoryIfMatch(v.rowVersion),
      ),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_printDispensingLabel */
export function usePrintDispensingLabel() {
  return useMutation({
    mutationFn: (allocationId: number) => openHtmlPrint(getInventoryPrintDispensingLabelUrl(allocationId)),
  });
}

/** @api-hook inventory_printReturnLabel */
export function usePrintDispenseReturnLabel() {
  return useMutation({
    mutationFn: (id: number) => openHtmlPrint(getInventoryPrintReturnLabelUrl(id)),
  });
}
