import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { productionIfMatch } from '../http-helpers';
import { createProcessRecord, getProcessRecord, listProcessRecords, verifyProcessRecord } from './clients';
import { invalidateProductionQueries } from '../invalidateQueries';
import { PRODUCTION_BATCHES_KEY } from '../queryKeys';
import type { CreateProcessRecordRequest, VerifyProcessRecordRequest } from './types';

function useInvalidateProduction() {
  const queryClient = useQueryClient();
  return () => invalidateProductionQueries(queryClient);
}

/** @api-hook production_getProcessRecord */
export function useProcessRecord(recordId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'records', 'one', recordId],
    queryFn: ({ signal }) => getProcessRecord(recordId ?? 0, { signal }),
    enabled: recordId !== null,
  });
}

/** @api-hook production_listProcessRecords */
export function useProcessRecords(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'records', batchId],
    queryFn: ({ signal }) => listProcessRecords(batchId ?? 0, { signal }),
    enabled: batchId !== null,
  });
}

/** @api-hook production_createProcessRecord */
export function useCreateProcessRecord() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { batchId: number; body: CreateProcessRecordRequest }) =>
      createProcessRecord(v.batchId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook production_verifyProcessRecord */
export function useVerifyProcessRecord() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { recordId: number; rowVersion: string; body: VerifyProcessRecordRequest }) =>
      verifyProcessRecord(v.recordId, v.body, productionIfMatch(v.rowVersion)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PRODUCTION_BATCHES_KEY }),
    onSettled: invalidate,
  });
}
