import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

interface UnitRow {
  readonly id: number;
  readonly code: string;
  readonly nameFa: string;
  readonly isActive: boolean;
}

interface PagedUnits {
  readonly items: readonly UnitRow[];
}

const UNITS_KEY = ['reference', 'units', 'picker'] as const;

/** @ui-hook */
export function useUnitPicker() {
  return useQuery({
    queryKey: UNITS_KEY,
    queryFn: ({ signal }) =>
      http<PagedUnits>('/v1/reference/units?page=1&pageSize=200&sort=code', { signal }),
    staleTime: 5 * 60_000,
  });
}
