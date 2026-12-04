import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  createNextSpecVersion,
  createSpec,
  createSpecTest,
  deactivateSpecTest,
  getSpec,
  listSpecs,
  transitionSpec,
  updateSpecTest,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateSpecCommand,
  ItemActivationRequest,
  MasterDataListSpecsParams,
  SpecTestRequest,
  StatusTransitionRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listSpecs */
export function useSpecs(params: MasterDataListSpecsParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'specs', 'list', params],
    queryFn: ({ signal }) => listSpecs(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getSpec */
export function useSpec(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'specs', 'one', id],
    queryFn: ({ signal }) => getSpec(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createSpec */
export function useCreateSpec() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateSpecCommand) => createSpec(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_createNextSpecVersion */
export function useCreateNextSpecVersion() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (id: number) => createNextSpecVersion(id),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_transitionSpec */
export function useTransitionSpec() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: StatusTransitionRequest }) =>
      transitionSpec(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_createSpecTest */
export function useCreateSpecTest() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { specId: number; rowVersion: string; body: SpecTestRequest }) =>
      createSpecTest(v.specId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateSpecTest */
export function useUpdateSpecTest() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { specId: number; testId: number; rowVersion: string; body: SpecTestRequest }) =>
      updateSpecTest(v.specId, v.testId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateSpecTest */
export function useDeactivateSpecTest() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { specId: number; testId: number; rowVersion: string; body: ItemActivationRequest }) =>
      deactivateSpecTest(v.specId, v.testId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
