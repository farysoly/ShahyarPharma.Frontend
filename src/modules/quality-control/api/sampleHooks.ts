import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createSample, getSample, listSamples, listSampleSpecTests } from './clients';
import { invalidateQcQueries } from '../invalidateQueries';
import { QC_KEY } from '../queryKeys';
import type { CreateSampleRequest, QualityControlListSamplesParams } from './types';

function useInvalidateQc() {
  const queryClient = useQueryClient();
  return () => {
    invalidateQcQueries(queryClient);
  };
}

/** @api-hook quality_control_listSamples */
export function useSamples(params: QualityControlListSamplesParams, enabled = true) {
  return useQuery({
    queryKey: [...QC_KEY, 'samples', 'list', params],
    queryFn: ({ signal }) => listSamples(params, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** @api-hook quality_control_getSample */
export function useSample(id: number | null) {
  return useQuery({
    queryKey: [...QC_KEY, 'samples', 'one', id],
    queryFn: ({ signal }) => getSample(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook quality_control_createSample */
export function useCreateSample() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (body: CreateSampleRequest) => createSample(body),
    onSettled: invalidate,
  });
}

/** @api-hook quality_control_listSampleSpecTests */
export function useSampleSpecTests(sampleId: number | null) {
  return useQuery({
    queryKey: [...QC_KEY, 'samples', 'spec-tests', sampleId],
    queryFn: ({ signal }) => listSampleSpecTests(sampleId ?? 0, { signal }),
    enabled: sampleId !== null,
  });
}
