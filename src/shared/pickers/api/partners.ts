import { http } from '@shahyar/api';
import { useQueries, useQuery } from '@tanstack/react-query';

import { PICKER_KEY, PICKER_STALE_MS, withQuery, type Paged } from '../query';

export interface PickerPartner {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

const SUPPLIERS_KEY = [...PICKER_KEY, 'suppliers'] as const;
const CUSTOMERS_KEY = [...PICKER_KEY, 'customers'] as const;

function fetchSupplier(id: number, signal: AbortSignal) {
  return http<PickerPartner>(`/v1/master-data/suppliers/${String(id)}`, { signal });
}

/** @ui-hook */
export function usePickerSuppliers(search?: string, enabled = true) {
  return useQuery({
    queryKey: [...SUPPLIERS_KEY, search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerPartner>>(
        withQuery('/v1/master-data/suppliers', {
          page: 1,
          pageSize: 100,
          isActive: true,
          sort: 'code',
          search,
        }),
        { signal },
      ),
    staleTime: PICKER_STALE_MS,
    enabled,
  });
}

/** @ui-hook */
export function usePickerSuppliersByIds(ids: readonly number[], enabled: boolean) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: [...SUPPLIERS_KEY, 'one', id],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchSupplier(id, signal),
      staleTime: PICKER_STALE_MS,
      enabled,
    })),
  });
}

/** @ui-hook */
export function usePickerCustomers(search?: string) {
  return useQuery({
    queryKey: [...CUSTOMERS_KEY, search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerPartner>>(
        withQuery('/v1/master-data/customers', {
          page: 1,
          pageSize: 100,
          isActive: true,
          sort: 'code',
          search,
        }),
        { signal },
      ),
    staleTime: PICKER_STALE_MS,
  });
}
