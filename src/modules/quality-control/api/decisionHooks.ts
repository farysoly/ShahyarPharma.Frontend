import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qualityControlIfMatch } from '../http-helpers';
import { createQcDecision, listQcDecisions } from './clients';
import { invalidateQcQueries } from '../invalidateQueries';
import { QC_KEY } from '../queryKeys';
import type { CreateQcDecisionRequest, QualityControlListDecisionsParams } from './types';

function useInvalidateQc() {
  const queryClient = useQueryClient();
  return () => {
    invalidateQcQueries(queryClient);
  };
}

/** @api-hook quality_control_createDecision */
export function useCreateQcDecision() {
  const invalidate = useInvalidateQc();
  return useMutation({
    mutationFn: (v: { lotRowVersion?: string; body: CreateQcDecisionRequest }) =>
      createQcDecision(
        v.body,
        v.lotRowVersion === undefined || v.lotRowVersion === ''
          ? undefined
          : qualityControlIfMatch(v.lotRowVersion),
      ),
    onSettled: invalidate,
  });
}

/** @ui-hook — lot-scoped wrapper around quality_control_listDecisions */
export function useLotQcDecisions(lotId: number | null) {
  return useQcDecisions(lotId === null ? null : { lotId });
}

/** @api-hook quality_control_listDecisions */
export function useQcDecisions(params: QualityControlListDecisionsParams | null) {
  return useQuery({
    queryKey: [...QC_KEY, 'decisions', 'list', params],
    queryFn: ({ signal }) => listQcDecisions(params ?? { lotId: 0 }, { signal }),
    enabled: params !== null,
  });
}
