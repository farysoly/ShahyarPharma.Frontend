import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { planningIfMatch } from '../http-helpers';
import {
  bulkUpsertSalesHistory,
  getSalesHistory,
  getSalesHistoryImportTemplate,
  importSalesHistory,
  upsertSalesHistory,
} from './clients';
import { invalidatePlanningQueries } from '../invalidateQueries';
import { PLANNING_KEY } from '../queryKeys';
import type {
  BulkUpsertSalesHistoryCommand,
  ImportSalesHistoryCommand,
  PlanningGetImportTemplateParams,
  PlanningGetSalesHistoryParams,
  UpsertSalesHistoryCommand,
} from './types';

function useInvalidatePlanning() {
  const queryClient = useQueryClient();
  return () => invalidatePlanningQueries(queryClient);
}

/** @api-hook planning_getSalesHistory */
export function useSalesHistory(
  params: PlanningGetSalesHistoryParams,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: [...PLANNING_KEY, 'sales-history', params],
    queryFn: ({ signal }) => getSalesHistory(params, { signal }),
    enabled: options.enabled ?? true,
  });
}

/** @api-hook planning_upsertSalesHistory */
export function useUpsertSalesHistory() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (v: { rowVersion?: string; body: UpsertSalesHistoryCommand }) =>
      upsertSalesHistory(v.body, v.rowVersion === undefined ? undefined : planningIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook planning_bulkUpsertSalesHistory */
export function useBulkUpsertSalesHistory() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: BulkUpsertSalesHistoryCommand) => bulkUpsertSalesHistory(body),
    onSettled: invalidate,
  });
}

/** @api-hook planning_importSalesHistory */
export function useImportSalesHistory() {
  const invalidate = useInvalidatePlanning();
  return useMutation({
    mutationFn: (body: ImportSalesHistoryCommand) => importSalesHistory(body),
    onSettled: invalidate,
  });
}

/** @api-hook planning_getImportTemplate */
export function useSalesHistoryImportTemplate() {
  return useMutation({
    mutationFn: (params: PlanningGetImportTemplateParams) => getSalesHistoryImportTemplate(params),
  });
}
