import { useQuery } from '@tanstack/react-query';

import { TRACEABILITY_KEY } from '../queryKeys';
import { getBackwardTrace, getForwardTrace } from './clients';

/** @api-hook traceability_getBackwardTrace */
export function useBackwardTrace(fgLotId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: [...TRACEABILITY_KEY, 'backward', fgLotId],
    queryFn: ({ signal }) => getBackwardTrace(fgLotId ?? 0, { signal }),
    enabled: enabled && fgLotId !== null,
    staleTime: 0,
  });
}

/** @api-hook traceability_getForwardTrace */
export function useForwardTrace(lotId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: [...TRACEABILITY_KEY, 'forward', lotId],
    queryFn: ({ signal }) => getForwardTrace(lotId ?? 0, { signal }),
    enabled: enabled && lotId !== null,
    staleTime: 0,
  });
}
