import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { PICKER_KEY, withQuery, type Paged } from '../query';

export interface PickerPlannedBatch {
  readonly id: number;
  readonly mpsNumber: string;
  readonly productName: string;
  readonly batchNumber: string | null;
  readonly plannedYear: number;
  readonly plannedMonth: number;
  readonly statusName: string | null;
}

export interface PickerMps {
  readonly id: number;
  readonly number: string;
  readonly statusCode: string;
  readonly statusName: string | null;
}

const BATCHES_KEY = [...PICKER_KEY, 'planned-batches'] as const;
const MPS_KEY = [...PICKER_KEY, 'mps'] as const;

/** @ui-hook */
export function usePickerPlannedBatches() {
  return useQuery({
    queryKey: BATCHES_KEY,
    queryFn: ({ signal }) =>
      http<Paged<PickerPlannedBatch>>(
        withQuery('/v1/planning/planned-batches', { page: 1, pageSize: 100, sort: '-id' }),
        { signal },
      ),
    staleTime: 15_000,
  });
}

/** @ui-hook */
export function usePickerMps(search?: string) {
  return useQuery({
    queryKey: [...MPS_KEY, search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerMps>>(
        withQuery('/v1/planning/mps', { page: 1, pageSize: 100, sort: 'number', search }),
        {
          signal,
        },
      ),
    staleTime: 30_000,
  });
}
