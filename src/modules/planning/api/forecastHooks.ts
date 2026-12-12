import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import {
  adjustForecast,
  getForecasts,
  getForecastWorkbench,
  getForecastWorkbenchProduct,
  runForecast,
  setProductForecastMethod,
} from './clients';
import { invalidatePlanningQueries } from '../invalidateQueries';
import { PLANNING_KEY } from '../queryKeys';
import type {
  AdjustForecastRequest,
  PlanningGetForecastsParams,
  PlanningGetWorkbenchParams,
  RunForecastRequest,
  SetProductForecastMethodRequest,
} from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => invalidatePlanningQueries(queryClient);
}

/** @api-hook planning_getForecasts */
export function useForecasts(
  params: PlanningGetForecastsParams,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'forecasts', params],
    queryFn: ({ signal }) => getForecasts(params, { signal }),
    enabled: options.enabled ?? true,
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

/** @api-hook planning_getWorkbench */
export function useForecastWorkbench(params: PlanningGetWorkbenchParams = {}) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'workbench', params],
    queryFn: ({ signal }) => getForecastWorkbench(params, { signal }),
  });
}

/** @api-hook planning_getWorkbenchProduct */
export function useForecastWorkbenchProduct(
  productId: number | null,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'workbench-product', productId],
    queryFn: ({ signal }) => getForecastWorkbenchProduct(productId ?? 0, {}, { signal }),
    enabled: (options.enabled ?? true) && productId !== null && productId > 0,
  });
}
