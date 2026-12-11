import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qualityControlIfMatch } from '../http-helpers';
import { createTestResult, listTestResults, updateTestResult } from './clients';
import { invalidateQcQueries } from '../invalidateQueries';
import { QC_KEY } from '../queryKeys';
import type {
  CreateTestResultRequest,
  QualityControlListTestResultsParams,
  UpdateTestResultRequest,
} from './types';

function useInvalidateQc() {
  const queryClient = useQueryClient();
  return () => {
    invalidateQcQueries(queryClient);
  };
}

/** @api-hook quality_control_listTestResults */
export function useTestResults(params: QualityControlListTestResultsParams, enabled = true) {
  return useQuery({
    queryKey: [...QC_KEY, 'results', 'list', params],
    queryFn: ({ signal }) => listTestResults(params, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** @api-hook quality_control_createTestResult */
export function useCreateTestResult() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (body: CreateTestResultRequest) => createTestResult(body),
    onSettled: invalidate,
  });
}

/** @api-hook quality_control_updateTestResult */
export function useUpdateTestResult() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateTestResultRequest }) =>
      updateTestResult(v.id, v.body, qualityControlIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}
