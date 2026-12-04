import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import {
  activateCustomer,
  createCustomer,
  deactivateCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateCustomerCommand,
  ItemActivationRequest,
  MasterDataListCustomersParams,
  UpdateCustomerRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listCustomers */
export function useCustomers(params: MasterDataListCustomersParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'customers', 'list', params],
    queryFn: ({ signal }) => listCustomers(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getCustomer */
export function useCustomer(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'customers', 'one', id],
    queryFn: ({ signal }) => getCustomer(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createCustomer */
export function useCreateCustomer() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateCustomerCommand) => createCustomer(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateCustomer */
export function useUpdateCustomer() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateCustomerRequest }) =>
      updateCustomer(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_activateCustomer */
export function useActivateCustomer() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      activateCustomer(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateCustomer */
export function useDeactivateCustomer() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      deactivateCustomer(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
