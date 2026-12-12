import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { PICKER_KEY, PICKER_STALE_MS, withQuery, type Paged } from '../query';

export interface PickerUnit {
  readonly id: number;
  readonly code: string;
  readonly nameFa: string;
  readonly dimensionCode: string;
  readonly decimalPlaces: number;
  readonly isActive: boolean;
}

const UNITS_KEY = [...PICKER_KEY, 'units'] as const;

/** @ui-hook */
export function usePickerUnits() {
  return useQuery({
    queryKey: UNITS_KEY,
    queryFn: ({ signal }) =>
      http<Paged<PickerUnit>>(withQuery('/v1/reference/units', { page: 1, pageSize: 200, sort: 'code' }), {
        signal,
      }),
    staleTime: PICKER_STALE_MS,
  });
}
