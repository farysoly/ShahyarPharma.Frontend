import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { PICKER_KEY, withQuery, type Paged } from '../query';

export interface PickerLot {
  readonly id: number;
  readonly number: string;
  readonly itemId: number;
  readonly statusCode: string;
  readonly expiryDate: string;
}

export interface PickerContainer {
  readonly id: number;
  readonly lotId: number;
  readonly no: number;
  readonly qty: string;
  readonly locationCode: string | null;
}

export interface PickerLocation {
  readonly id: number;
  readonly code: string;
  readonly name: string;
}

const LOTS_KEY = [...PICKER_KEY, 'lots'] as const;
const CONTAINERS_KEY = [...PICKER_KEY, 'containers'] as const;
const LOCATIONS_KEY = [...PICKER_KEY, 'locations'] as const;

/** @ui-hook */
export function usePickerLots(args: { search?: string; itemId?: number }) {
  return useQuery({
    queryKey: [...LOTS_KEY, args],
    queryFn: ({ signal }) =>
      http<Paged<PickerLot>>(
        withQuery('/v1/inventory/lots', {
          page: 1,
          pageSize: 100,
          sort: 'expiryDate',
          search: args.search,
          itemId: args.itemId,
        }),
        { signal },
      ),
    staleTime: 15_000,
  });
}

/** @ui-hook */
export function usePickerContainers(lotId: number | null) {
  return useQuery({
    queryKey: [...CONTAINERS_KEY, lotId],
    queryFn: ({ signal }) =>
      http<readonly PickerContainer[]>(`/v1/inventory/lots/${String(lotId ?? 0)}/containers`, { signal }),
    enabled: lotId !== null,
    staleTime: 15_000,
  });
}

/** @ui-hook */
export function usePickerLocations(search?: string) {
  return useQuery({
    queryKey: [...LOCATIONS_KEY, search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerLocation>>(
        withQuery('/v1/inventory/locations', {
          page: 1,
          pageSize: 100,
          isActive: true,
          sort: 'code',
          search,
        }),
        { signal },
      ),
    staleTime: 60_000,
  });
}
