import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qualityControlIfMatch } from '../http-helpers';
import { createQcDecision, listQcDecisions } from './clients';
import { invalidateQcQueries } from '../invalidateQueries';
import { QC_KEY } from '../queryKeys';
import type { CreateQcDecisionRequest } from './types';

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
    mutationFn: (v: { lotRowVersion: string; body: CreateQcDecisionRequest }) =>
      createQcDecision(v.body, qualityControlIfMatch(v.lotRowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook quality_control_listDecisions */
export function useLotQcDecisions(lotId: number | null) {
  return useQuery({
    queryKey: [...QC_KEY, 'decisions', 'lot', lotId],
    queryFn: ({ signal }) => listQcDecisions({ lotId: lotId ?? 0 }, { signal }),
    enabled: lotId !== null,
  });
}
