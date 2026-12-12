import { useDebouncedValue } from '@shahyar/hooks';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { productionIfMatch } from '../http-helpers';
import {
  getPackaging,
  getYield,
  getYieldPreview,
  getYieldSettings,
  listHolds,
  placeHold,
  releaseHold,
  savePackaging,
  updateYieldSettings,
  type UpdateYieldSettingsRequest,
} from './clients';
import { invalidateProductionQueries } from '../invalidateQueries';
import { PRODUCTION_BATCHES_KEY, PRODUCTION_KEY } from '../queryKeys';
import type { PlaceHoldRequest, ReleaseHoldRequest, SavePackagingRequest } from './types';

function useInvalidateProduction() {
  const queryClient = useQueryClient();
  return () => invalidateProductionQueries(queryClient);
}

/** @api-hook production_getPackaging */
export function usePackaging(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'packaging', batchId],
    queryFn: ({ signal }) => getPackaging(batchId ?? 0, { signal }),
    enabled: batchId !== null,
    staleTime: 0,
  });
}

/** @api-hook production_savePackaging */
export function useSavePackaging() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { batchId: number; rowVersion: string; body: SavePackagingRequest }) =>
      savePackaging(v.batchId, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook production_getYield */
export function useYield(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'yield', batchId],
    queryFn: ({ signal }) => getYield(batchId ?? 0, { signal }),
    enabled: batchId !== null,
  });
}

/** @api-hook production_getYieldPreview */
export function useYieldPreview(
  batchId: number | null,
  counts: {
    readonly primaryCount: number | null;
    readonly cartonCount: number | null;
    readonly masterCount: number | null;
    readonly looseUnits: number | null;
  },
) {
  const primaryCount = useDebouncedValue(counts.primaryCount);
  const cartonCount = useDebouncedValue(counts.cartonCount);
  const masterCount = useDebouncedValue(counts.masterCount);
  const looseUnits = useDebouncedValue(counts.looseUnits);
  const enabled =
    batchId !== null &&
    primaryCount !== null &&
    cartonCount !== null &&
    masterCount !== null &&
    looseUnits !== null;
  return useQuery({
    queryKey: [
      ...PRODUCTION_BATCHES_KEY,
      'yield-preview',
      batchId,
      primaryCount,
      cartonCount,
      masterCount,
      looseUnits,
    ],
    queryFn: ({ signal }) =>
      getYieldPreview(
        batchId ?? 0,
        {
          primaryCount: primaryCount ?? 0,
          cartonCount: cartonCount ?? 0,
          masterCount: masterCount ?? 0,
          looseUnits: looseUnits ?? 0,
        },
        { signal },
      ),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** @api-hook production_listHolds */
export function useHolds(batchId: number | null) {
  return useQuery({
    queryKey: [...PRODUCTION_BATCHES_KEY, 'holds', batchId],
    queryFn: ({ signal }) => listHolds(batchId ?? 0, { signal }),
    enabled: batchId !== null,
  });
}

/** @api-hook production_placeHold */
export function usePlaceHold() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { batchId: number; body: PlaceHoldRequest }) => placeHold(v.batchId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook production_getYieldSettings */
export function useYieldSettings() {
  return useQuery({
    queryKey: [...PRODUCTION_KEY, 'yield-settings'],
    queryFn: ({ signal }) => getYieldSettings({ signal }),
    staleTime: 0,
  });
}

/** @api-hook production_updateYieldSettings */
export function useUpdateYieldSettings() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { rowVersion: string; body: UpdateYieldSettingsRequest }) =>
      updateYieldSettings(v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook production_releaseHold */
export function useReleaseHold() {
  const invalidate = useInvalidateProduction();
  return useMutation({
    mutationFn: (v: { holdId: number; rowVersion: string; body: ReleaseHoldRequest }) =>
      releaseHold(v.holdId, v.body, productionIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
