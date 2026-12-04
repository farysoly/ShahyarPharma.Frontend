import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  createApprovedSource,
  getApprovedSource,
  listApprovedSources,
  transitionApprovedSource,
  updateApprovedSource,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateApprovedSourceCommand,
  MasterDataListApprovedSourcesParams,
  StatusTransitionRequest,
  UpdateApprovedSourceRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listApprovedSources */
export function useApprovedSources(params: MasterDataListApprovedSourcesParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'approved-sources', 'list', params],
    queryFn: ({ signal }) => listApprovedSources(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getApprovedSource */
export function useApprovedSource(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'approved-sources', 'one', id],
    queryFn: ({ signal }) => getApprovedSource(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createApprovedSource */
export function useCreateApprovedSource() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateApprovedSourceCommand) => createApprovedSource(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateApprovedSource */
export function useUpdateApprovedSource() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateApprovedSourceRequest }) =>
      updateApprovedSource(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_transitionApprovedSource */
export function useTransitionApprovedSource() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: StatusTransitionRequest }) =>
      transitionApprovedSource(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
