import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { masterDataIfMatch } from '../http-helpers';
import { activateItem, createItem, deactivateItem, getItem, listItems, updateItem } from './clients';
import { MASTER_DATA_KEY } from '../queryKeys';
import type {
  CreateItemCommand,
  ItemActivationRequest,
  MasterDataListItemsParams,
  UpdateItemRequest,
} from './types';

function useInvalidateMasterData() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: MASTER_DATA_KEY });
}

/** @api-hook master_data_listItems */
export function useItems(params: MasterDataListItemsParams) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'items', 'list', params],
    queryFn: ({ signal }) => listItems(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook master_data_getItem */
export function useItem(id: number | null) {
  return useQuery({
    queryKey: [...MASTER_DATA_KEY, 'items', 'one', id],
    queryFn: ({ signal }) => getItem(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook master_data_createItem */
export function useCreateItem() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (body: CreateItemCommand) => createItem(body),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_updateItem */
export function useUpdateItem() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateItemRequest }) =>
      updateItem(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_activateItem */
export function useActivateItem() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      activateItem(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook master_data_deactivateItem */
export function useDeactivateItem() {
  const invalidate = useInvalidateMasterData();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ItemActivationRequest }) =>
      deactivateItem(v.id, v.body, masterDataIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
