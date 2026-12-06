import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

export interface PickerPartner {
  readonly id: number;
  readonly code: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

const SUPPLIERS_KEY = ['picker', 'suppliers'] as const;
const CUSTOMERS_KEY = ['picker', 'customers'] as const;

/** @ui-hook */
export function usePickerSuppliers(search?: string) {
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
    staleTime: 30_000,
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
    staleTime: 30_000,
  });
}
