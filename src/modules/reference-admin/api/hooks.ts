import { http } from '@shahyar/api';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { referenceIfMatch } from '../http-helpers';
import {
  activateLookupItem,
  activateNumberSeries,
  activateUnitConversion,
  createLookupItem,
  createNumberSeries,
  createUnitConversion,
  deactivateLookupItem,
  deactivateNumberSeries,
  deactivateUnitConversion,
  listLookupTypes,
  listNumberSeries,
  listUnitConversions,
  updateLookupItem,
  updateNumberSeries,
  updateUnitConversion,
} from './clients';
import type {
  ChangeReasonBody,
  CreateLookupItemRequest,
  CreateNumberSeriesCommand,
  CreateUnitConversionCommand,
  ListUnitConversionsParams,
  LookupView,
  UpdateLookupItemRequest,
  UpdateNumberSeriesRequest,
  UpdateUnitConversionRequest,
} from './types';
import { LOOKUP_TYPES_KEY, NUMBER_SERIES_KEY, UNIT_CONVERSIONS_KEY } from '../queryKeys';

const LOOKUP_ITEMS_KEY = ['reference', 'lookups'] as const;

function useInvalidateReference() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: NUMBER_SERIES_KEY });
    void queryClient.invalidateQueries({ queryKey: LOOKUP_TYPES_KEY });
    void queryClient.invalidateQueries({ queryKey: LOOKUP_ITEMS_KEY });
    void queryClient.invalidateQueries({ queryKey: UNIT_CONVERSIONS_KEY });
  };
}

/** @api-hook reference_listNumberSeries */
export function useNumberSeries() {
  return useQuery({
    queryKey: NUMBER_SERIES_KEY,
    queryFn: ({ signal }) => listNumberSeries({ signal }),
    staleTime: 0,
  });
}

/** @api-hook reference_createNumberSeries */
export function useCreateNumberSeries() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (body: CreateNumberSeriesCommand) => createNumberSeries(body),
    onSettled: invalidate,
  });
}

/** @api-hook reference_updateNumberSeries */
export function useUpdateNumberSeries() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateNumberSeriesRequest }) =>
      updateNumberSeries(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_activateNumberSeries */
export function useActivateNumberSeries() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      activateNumberSeries(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_deactivateNumberSeries */
export function useDeactivateNumberSeries() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      deactivateNumberSeries(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_listLookupTypes */
export function useLookupTypes() {
  return useQuery({
    queryKey: LOOKUP_TYPES_KEY,
    queryFn: ({ signal }) => listLookupTypes({ signal }),
    staleTime: 60_000,
  });
}

/** @ui-hook */
export function useLookupCatalog(typeCode: string) {
  return useQuery({
    queryKey: [...LOOKUP_ITEMS_KEY, typeCode],
    queryFn: ({ signal }) =>
      http<LookupView>(`/v1/reference/lookups/${encodeURIComponent(typeCode)}`, { signal }),
    enabled: typeCode !== '',
    staleTime: 0,
  });
}

/** @api-hook reference_createLookupItem */
export function useCreateLookupItem() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { typeCode: string; body: CreateLookupItemRequest }) =>
      createLookupItem(v.typeCode, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook reference_updateLookupItem */
export function useUpdateLookupItem() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateLookupItemRequest }) =>
      updateLookupItem(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_activateLookupItem */
export function useActivateLookupItem() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      activateLookupItem(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_deactivateLookupItem */
export function useDeactivateLookupItem() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      deactivateLookupItem(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_listUnitConversions */
export function useUnitConversions(params: ListUnitConversionsParams) {
  return useQuery({
    queryKey: [...UNIT_CONVERSIONS_KEY, params],
    queryFn: ({ signal }) => listUnitConversions(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook reference_createUnitConversion */
export function useCreateUnitConversion() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (body: CreateUnitConversionCommand) => createUnitConversion(body),
    onSettled: invalidate,
  });
}

/** @api-hook reference_updateUnitConversion */
export function useUpdateUnitConversion() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateUnitConversionRequest }) =>
      updateUnitConversion(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_activateUnitConversion */
export function useActivateUnitConversion() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      activateUnitConversion(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook reference_deactivateUnitConversion */
export function useDeactivateUnitConversion() {
  const invalidate = useInvalidateReference();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ChangeReasonBody }) =>
      deactivateUnitConversion(v.id, v.body, referenceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
