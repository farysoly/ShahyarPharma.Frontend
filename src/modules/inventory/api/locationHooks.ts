import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inventoryIfMatch } from '../http-helpers';
import { createLocation, getLocation, listLocations, setLocationActive, updateLocation } from './clients';
import { invalidateInventoryQueries } from '../invalidateQueries';
import { INVENTORY_KEY } from '../queryKeys';
import type {
  CreateLocationRequest,
  InventoryListLocationsParams,
  SetLocationActiveRequest,
  UpdateLocationRequest,
} from './types';

/** @api-hook inventory_listLocations */
export function useLocations(params: InventoryListLocationsParams) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'locations', 'list', params],
    queryFn: ({ signal }) => listLocations(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook inventory_getLocation */
export function useLocation(id: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'locations', 'one', id],
    queryFn: ({ signal }) => getLocation(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

function useInvalidateInventory() {
  const queryClient = useQueryClient();
  return () => invalidateInventoryQueries(queryClient);
}

/** @api-hook inventory_createLocation */
export function useCreateLocation() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (body: CreateLocationRequest) => createLocation(body),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_updateLocation */
export function useUpdateLocation() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateLocationRequest }) =>
      updateLocation(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook inventory_setLocationActive */
export function useSetLocationActive() {
  const invalidate = useInvalidateInventory();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: SetLocationActiveRequest }) =>
      setLocationActive(v.id, v.body, inventoryIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
