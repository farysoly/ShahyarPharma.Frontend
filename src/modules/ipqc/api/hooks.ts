import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ipqcIfMatch } from '../http-helpers';
import {
  createIpqcDecision,
  createOutcomeEffect,
  decideIpqcDecision,
  getIpqcDecision,
  getIpqcQueue,
  listIpqcDecisions,
  listOutcomeEffects,
  setOutcomeEffectActive,
  transitionIpqcDecision,
  updateOutcomeEffect,
} from './clients';
import { IPQC_KEY } from '../queryKeys';
import type {
  CreateIpqcDecisionRequest,
  CreateIpqcOutcomeEffectRequest,
  DecideIpqcDecisionRequest,
  IpqcGetQueueParams,
  IpqcListDecisionsParams,
  IpqcListOutcomeEffectsParams,
  SetIpqcOutcomeEffectActiveRequest,
  TransitionIpqcDecisionRequest,
  UpdateIpqcOutcomeEffectRequest,
} from './types';

function useInvalidateIpqc() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: IPQC_KEY });
}

/** @api-hook ipqc_listDecisions */
export function useIpqcDecisions(params: IpqcListDecisionsParams) {
  return useQuery({
    queryKey: [...IPQC_KEY, 'decisions', 'list', params],
    queryFn: ({ signal }) => listIpqcDecisions(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook ipqc_getDecision */
export function useIpqcDecision(id: number | null) {
  return useQuery({
    queryKey: [...IPQC_KEY, 'decisions', 'one', id],
    queryFn: ({ signal }) => getIpqcDecision(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook ipqc_getQueue */
export function useIpqcQueue(point: string, params: Omit<IpqcGetQueueParams, 'point'> = {}) {
  return useQuery({
    queryKey: [...IPQC_KEY, 'queue', point, params],
    queryFn: ({ signal }) => getIpqcQueue({ ...params, point }, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook ipqc_createDecision */
export function useCreateIpqcDecision() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (body: CreateIpqcDecisionRequest) => createIpqcDecision(body),
    onSettled: invalidate,
  });
}

/** @api-hook ipqc_decideDecision */
export function useDecideIpqcDecision() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: DecideIpqcDecisionRequest }) =>
      decideIpqcDecision(v.id, v.body, ipqcIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook ipqc_transitionDecision */
export function useTransitionIpqcDecision() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: TransitionIpqcDecisionRequest }) =>
      transitionIpqcDecision(v.id, v.body, ipqcIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook ipqc_listOutcomeEffects */
export function useOutcomeEffects(params: IpqcListOutcomeEffectsParams) {
  return useQuery({
    queryKey: [...IPQC_KEY, 'effects', 'list', params],
    queryFn: ({ signal }) => listOutcomeEffects(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook ipqc_createOutcomeEffect */
export function useCreateOutcomeEffect() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (body: CreateIpqcOutcomeEffectRequest) => createOutcomeEffect(body),
    onSettled: invalidate,
  });
}

/** @api-hook ipqc_updateOutcomeEffect */
export function useUpdateOutcomeEffect() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateIpqcOutcomeEffectRequest }) =>
      updateOutcomeEffect(v.id, v.body, ipqcIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook ipqc_setOutcomeEffectActive */
export function useSetOutcomeEffectActive() {
  const invalidate = useInvalidateIpqc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: SetIpqcOutcomeEffectActiveRequest }) =>
      setOutcomeEffectActive(v.id, v.body, ipqcIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
