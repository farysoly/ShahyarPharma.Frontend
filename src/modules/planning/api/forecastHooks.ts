import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import { adjustForecast, getForecasts, runForecast, setProductForecastMethod } from './clients';
import { PLANNING_KEY } from '../queryKeys';
import type {
  AdjustForecastRequest,
  PlanningGetForecastsParams,
  RunForecastRequest,
  SetProductForecastMethodRequest,
} from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
}

/** @api-hook planning_getForecasts */
export function useForecasts(params: PlanningGetForecastsParams) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'forecasts', params],
    queryFn: ({ signal }) => getForecasts(params, { signal }),
  });
}

/** @api-hook planning_runForecast */
export function useRunForecast() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: RunForecastRequest) => runForecast(body),
    onSettled: invalidate,
  });
}

/** @api-hook planning_adjustForecast */
export function useAdjustForecast() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { forecastId: number; rowVersion: string; body: AdjustForecastRequest }) =>
      adjustForecast(v.forecastId, v.body, planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook planning_setProductForecastMethod */
export function useSetProductForecastMethod() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { productId: number; body: SetProductForecastMethodRequest }) =>
      setProductForecastMethod(v.productId, v.body),
    onSettled: invalidate,
  });
}
