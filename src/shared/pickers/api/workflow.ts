import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

export interface PickerStatusSet {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly entityType: string;
  readonly isActive: boolean;
}

export interface PickerStatus {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface PickerStatusSetDetail extends PickerStatusSet {
  readonly statuses: readonly PickerStatus[];
}

const SETS_KEY = ['picker', 'status-sets'] as const;

/** @ui-hook */
export function usePickerStatusSets() {
  return useQuery({
    queryKey: SETS_KEY,
    queryFn: ({ signal }) =>
      http<Paged<PickerStatusSet>>(
        withQuery('/v1/workflow/status-sets', { page: 1, pageSize: 100, isActive: true, sort: 'code' }),
        { signal },
      ),
    staleTime: 60_000,
  });
}

/** @ui-hook */
export function usePickerStatusSet(id: number | null) {
  return useQuery({
    queryKey: [...SETS_KEY, 'one', id],
    queryFn: ({ signal }) =>
      http<PickerStatusSetDetail>(`/v1/workflow/status-sets/${String(id ?? 0)}`, { signal }),
    enabled: id !== null,
    staleTime: 60_000,
  });
}
