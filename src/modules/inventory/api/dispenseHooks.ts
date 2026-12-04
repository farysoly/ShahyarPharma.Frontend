import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inventoryIfMatch } from '../http-helpers';
import { createDispenseRecord, listDispenseRecords, verifyDispenseRecord } from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  CreateDispenseRecordRequest,
  InventoryListDispenseRecordsParams,
  VerifyDispenseRecordRequest,
} from './types';

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_listDispenseRecords */
export function useDispenseRecords(params: InventoryListDispenseRecordsParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'dispense', 'list', params],
    queryFn: ({ signal }) => listDispenseRecords(params, { signal }),
    placeholderData: keepPreviousData,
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

/** @api-hook inventory_verifyDispenseRecord */
export function useVerifyDispenseRecord() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: VerifyDispenseRecordRequest }) =>
      verifyDispenseRecord(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
