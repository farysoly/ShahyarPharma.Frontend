import { http } from '@shahyar/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { APPROVED_SOURCE_STATUS_CODE } from '../approvedSourceStatusCode';
import { PICKER_KEY, PICKER_STALE_MS, withQuery, type Paged } from '../query';

export interface PickerApprovedSource {
  readonly id: number;
  readonly supplierId: number;
  readonly itemId: number;
  readonly statusCode: string;
}

const ASL_KEY = [...PICKER_KEY, 'approved-sources'] as const;

function fetchApprovedSources(itemId: number, signal: AbortSignal) {
  return http<Paged<PickerApprovedSource>>(
    withQuery('/v1/master-data/approved-sources', {
      page: 1,
      pageSize: 100,
      itemId,
      statusCode: APPROVED_SOURCE_STATUS_CODE,
    }),
    { signal },
  );
}

/** @ui-hook */
export function usePickerApprovedSources(itemId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: [...ASL_KEY, itemId],
    queryFn: ({ signal }) => fetchApprovedSources(itemId ?? 0, signal),
    staleTime: PICKER_STALE_MS,
    enabled: enabled && itemId !== null,
  });
}

/** @ui-hook */
export function usePickerApprovedSourcesLoader() {
  const queryClient = useQueryClient();
  return useCallback(
    (itemId: number): Promise<Paged<PickerApprovedSource>> =>
      queryClient.query({
        queryKey: [...ASL_KEY, itemId],
        queryFn: ({ signal }) => fetchApprovedSources(itemId, signal),
        staleTime: PICKER_STALE_MS,
      }),
    [queryClient],
  );
}
