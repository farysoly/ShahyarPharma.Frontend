import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  createBom,
  createBomLine,
  createNextBomVersion,
  deactivateBomLine,
  explodeBom,
  getBom,
  listBomLines,
  listBoms,
  transitionBom,
  updateBom,
  updateBomLine,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  BomLineRequest,
  CreateBomCommand,
  ItemActivationRequest,
  MasterDataExplodeBomParams,
  MasterDataListBomsParams,
  StatusTransitionRequest,
  UpdateBomRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listBoms */
export function useBoms(params: MasterDataListBomsParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'boms', 'list', params],
    queryFn: ({ signal }) => listBoms(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getBom */
export function useBom(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'boms', 'one', id],
    queryFn: ({ signal }) => getBom(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createBom */
export function useCreateBom() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateBomCommand) => createBom(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateBom */
export function useUpdateBom() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateBomRequest }) =>
      updateBom(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_createNextBomVersion */
export function useCreateNextBomVersion() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (id: number) => createNextBomVersion(id),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_transitionBom */
export function useTransitionBom() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: StatusTransitionRequest }) =>
      transitionBom(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_explodeBom */
export function useBomExplosion(bomId: number | null, params: MasterDataExplodeBomParams, enabled: boolean) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'boms', 'explode', bomId, params],
    queryFn: ({ signal }) => explodeBom(bomId ?? 0, params, { signal }),
    enabled: enabled && bomId !== null,
  });
}

/** @api-hook master_data_listBomLines */
export function useBomLines(bomId: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'boms', 'lines', bomId],
    queryFn: ({ signal }) => listBomLines(bomId ?? 0, { signal }),
    enabled: bomId !== null,
  });
}

/** @api-hook master_data_createBomLine */
export function useCreateBomLine() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { bomId: number; rowVersion: string; body: BomLineRequest }) =>
      createBomLine(v.bomId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateBomLine */
export function useUpdateBomLine() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { bomId: number; lineId: number; rowVersion: string; body: BomLineRequest }) =>
      updateBomLine(v.bomId, v.lineId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateBomLine */
export function useDeactivateBomLine() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { bomId: number; lineId: number; rowVersion: string; body: ItemActivationRequest }) =>
      deactivateBomLine(v.bomId, v.lineId, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
