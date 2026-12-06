import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

export interface PickerUnit {
  readonly id: number;
  readonly code: string;
  readonly nameFa: string;
  readonly dimensionCode: string;
  readonly isActive: boolean;
}

const UNITS_KEY = ['picker', 'units'] as const;

/** @ui-hook */
export function usePickerUnits() {
  return useQuery({
    queryKey: UNITS_KEY,
    queryFn: ({ signal }) =>
      http<Paged<PickerUnit>>(withQuery('/v1/reference/units', { page: 1, pageSize: 200, sort: 'code' }), {
        signal,
      }),
    staleTime: 5 * 60_000,
  });
}
