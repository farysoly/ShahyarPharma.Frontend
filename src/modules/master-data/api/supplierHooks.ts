import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  activateSupplier,
  createSupplier,
  deactivateSupplier,
  getSupplier,
  listSuppliers,
  updateSupplier,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateSupplierCommand,
  ItemActivationRequest,
  MasterDataListSuppliersParams,
  UpdateSupplierRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listSuppliers */
export function useSuppliers(params: MasterDataListSuppliersParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'suppliers', 'list', params],
    queryFn: ({ signal }) => listSuppliers(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getSupplier */
export function useSupplier(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'suppliers', 'one', id],
    queryFn: ({ signal }) => getSupplier(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createSupplier */
export function useCreateSupplier() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateSupplierCommand) => createSupplier(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateSupplier */
export function useUpdateSupplier() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateSupplierRequest }) =>
      updateSupplier(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_activateSupplier */
export function useActivateSupplier() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      activateSupplier(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateSupplier */
export function useDeactivateSupplier() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      deactivateSupplier(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
