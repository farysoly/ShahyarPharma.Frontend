import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createReading, createWaste, getWasteReport, listReadings, listWaste } from './clients';
import { invalidateProductionQueries } from '../invalidateQueries';
import { PRODUCTION_BATCHES_KEY, PRODUCTION_KEY } from '../queryKeys';
import type { CreateParameterReadingRequest, CreateWasteRecordRequest } from './types';

function useInvalidateProduction() {
  const queryClient = useQueryClient();
  return () => invalidateProductionQueries(queryClient);
}

/** @api-hook production_listReadings */
export function useReadings(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'readings', batchId],
    queryFn: ({ signal }) => listReadings(batchId ?? 0, { signal }),
    enabled: batchId !== null,
  });
}

/** @api-hook production_createReading */
export function useCreateReading() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { batchId: number; body: CreateParameterReadingRequest }) =>
      createReading(v.batchId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook production_listWaste */
export function useWaste(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'waste', batchId],
    queryFn: ({ signal }) => listWaste(batchId ?? 0, { signal }),
    enabled: batchId !== null,
  });
}

/** @api-hook production_createWaste */
export function useCreateWaste() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { batchId: number; body: CreateWasteRecordRequest }) => createWaste(v.batchId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook production_getWasteReport */
export function useWasteReport(enabled: boolean) {
  return useQuery({
    queryKey: [...PRODUCTION_KEY, 'waste-report'],
    enabled,
    queryFn: ({ signal }) => getWasteReport(undefined, { signal }),
    staleTime: 30_000,
  });
}
