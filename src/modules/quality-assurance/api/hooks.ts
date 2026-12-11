import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qualityAssuranceIfMatch } from '../http-helpers';
import { invalidateQualityAssuranceQueries } from '../invalidateQueries';
import { QUALITY_ASSURANCE_KEY } from '../queryKeys';
import {
  allowMinorRelease,
  closeDeviation,
  createDeviation,
  createDeviationFromIpqc,
  getBatchReleaseChecklist,
  getDeviation,
  getDeviationAllowedTransitions,
  listPendingIpqc,
  listReleaseDecisions,
  recordReleaseDecision,
  searchDeviations,
  transitionDeviation,
  updateDeviation,
} from './clients';
import type {
  AllowMinorReleaseRequest,
  CloseDeviationRequest,
  CreateDeviationRequest,
  DeviationTransitionRequest,
  QualityAssuranceSearchDeviationsParams,
  RecordReleaseDecisionRequest,
  UpdateDeviationRequest,
} from './types';

function useInvalidateQa() {
  const queryClient = useQueryClient();
  return () => invalidateQualityAssuranceQueries(queryClient);
}

/** @api-hook quality_assurance_searchDeviations */
export function useDeviations(params: QualityAssuranceSearchDeviationsParams) {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'deviations', 'list', params],
    queryFn: ({ signal }) => searchDeviations(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook quality_assurance_getDeviation */
export function useDeviation(id: number | null) {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'deviations', 'one', id],
    queryFn: ({ signal }) => getDeviation(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook quality_assurance_updateDeviation */
export function useUpdateDeviation() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateDeviationRequest }) =>
      updateDeviation(v.id, v.body, qualityAssuranceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_getDeviationAllowedTransitions */
export function useDeviationAllowedTransitions(id: number | null) {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'deviations', 'transitions', id],
    queryFn: ({ signal }) => getDeviationAllowedTransitions(id ?? 0, { signal }),
    enabled: id !== null,
  });
}

/** @api-hook quality_assurance_transitionDeviation */
export function useTransitionDeviation() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: DeviationTransitionRequest }) =>
      transitionDeviation(v.id, v.body, qualityAssuranceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_createDeviation */
export function useCreateDeviation() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (body: CreateDeviationRequest) => createDeviation(body),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_closeDeviation */
export function useCloseDeviation() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: CloseDeviationRequest }) =>
      closeDeviation(v.id, v.body, qualityAssuranceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_listPendingIpqc */
export function usePendingIpqc() {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'pending-ipqc'],
    queryFn: ({ signal }) => listPendingIpqc({ signal }),
    staleTime: 0,
  });
}

/** @api-hook quality_assurance_createDeviationFromIpqc */
export function useCreateDeviationFromIpqc() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (v: { ipqcDecisionId: number; body: CreateDeviationRequest }) =>
      createDeviationFromIpqc(v.ipqcDecisionId, v.body),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_allowMinorRelease */
export function useAllowMinorRelease() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: AllowMinorReleaseRequest }) =>
      allowMinorRelease(v.id, v.body, qualityAssuranceIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook quality_assurance_getBatchReleaseChecklist */
export function useBatchReleaseChecklist(batchId: number | null) {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'release-checklist', batchId],
    queryFn: ({ signal }) => getBatchReleaseChecklist(batchId ?? 0, { signal }),
    enabled: batchId !== null,
    staleTime: 0,
  });
}

/** @api-hook quality_assurance_listReleaseDecisions */
export function useReleaseDecisions(batchId: number | null) {
  return useQuery({
    queryKey: [...QUALITY_ASSURANCE_KEY, 'release-decisions', batchId],
    queryFn: ({ signal }) => listReleaseDecisions({ batchId: batchId ?? 0 }, { signal }),
    enabled: batchId !== null,
    staleTime: 0,
  });
}

/** @api-hook quality_assurance_recordReleaseDecision */
export function useRecordReleaseDecision() {
  const invalidate = useInvalidateQa();
  return useMutation({
    mutationFn: (body: RecordReleaseDecisionRequest) => recordReleaseDecision(body),
    onSettled: invalidate,
  });
}
