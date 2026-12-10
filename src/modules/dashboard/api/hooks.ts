import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ApiError, http } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';

import { useEntityStatusSet, type EntityStatus } from '../../../shared/pickers';
import { LOT_ENTITY } from '../../inventory';
import { DEVIATION_ENTITY } from '../../quality-assurance';
import { WORKFLOW_PERMISSIONS, type WORKFLOW_SYSTEM_MEANINGS } from '../../workflow';

const DASH = ['dashboard'] as const;
const COUNT = { page: 1, pageSize: 1 } as const;
const RECENT = { page: 1, pageSize: 5, sort: '-id' } as const;
const SAMPLE = { page: 1, pageSize: 50, sort: '-id' } as const;

const HOLD_SYSTEM_MEANING: (typeof WORKFLOW_SYSTEM_MEANINGS)[number] = 'HOLD';

const STATUS_SET_VIEW_DENIED = new ApiError({
  status: 403,
  code: 'auth.permission_denied',
  params: {},
  errors: null,
  correlationId: null,
});

function statusSetOutputError(
  enabled: boolean,
  canReadSets: boolean,
  set: { readonly isError: boolean; readonly error: unknown },
): unknown {
  if (!enabled) return undefined;
  if (!canReadSets) return STATUS_SET_VIEW_DENIED;
  return set.isError ? set.error : undefined;
}

function withStatusSetError<T>(query: UseQueryResult<T>, setError: unknown): UseQueryResult<T> {
  if (setError === undefined) return query;
  return {
    ...query,
    data: undefined,
    error: setError,
    isError: true,
    isPending: false,
    isSuccess: false,
    isLoading: false,
    status: 'error',
  } as UseQueryResult<T>;
}

interface Paged<T> {
  readonly total: number;
  readonly items: T[];
}

export interface DashCountBar {
  readonly code: string;
  readonly count: number;
}

export interface DashBatchRow {
  readonly plannedBatchId: number;
  readonly batchNumber: string | null;
  readonly statusCode: string;
}

export interface DashDeviationRow {
  readonly id: number;
  readonly number: string;
  readonly statusCode: string;
  readonly registeredDate: string;
  readonly isOverdue: boolean;
}

function activeNonTerminal(statuses: readonly EntityStatus[]): readonly EntityStatus[] {
  return statuses
    .filter((row) => row.isActive && !row.isTerminal)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code));
}

function qs(path: string, params: Record<string, string | number | boolean>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) q.set(key, String(value));
  return `${path}?${q.toString()}`;
}

function useCount(key: string, path: string, enabled: boolean, extra: Record<string, string | boolean> = {}) {
  return useQuery({
    queryKey: [...DASH, 'count', key, extra],
    enabled,
    queryFn: async ({ signal }) => {
      const page = await http<Paged<unknown>>(qs(path, { ...COUNT, ...extra }), { signal });
      return page.total;
    },
    staleTime: 30_000,
  });
}

/** @ui-hook — dashboard MPS version total (paged list, pageSize 1) */
export function useDashMpsCount(enabled: boolean) {
  return useCount('mps', '/v1/planning/mps', enabled);
}

/** @ui-hook — dashboard production batch total (paged list, pageSize 1) */
export function useDashBatchCount(enabled: boolean) {
  return useCount('batches', '/v1/production/batches', enabled);
}

/** @ui-hook — dashboard lot total (paged list, pageSize 1) */
export function useDashLotCount(enabled: boolean) {
  return useCount('lots', '/v1/inventory/lots', enabled);
}

/** @ui-hook — dashboard open deviation total (active non-terminal statuses) */
export function useDashDeviationCount(enabled: boolean) {
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const set = useEntityStatusSet(DEVIATION_ENTITY, enabled && canReadSets);
  const setError = statusSetOutputError(enabled, canReadSets, set);
  const openCodes = activeNonTerminal(set.statuses).map((row) => row.code);
  const query = useQuery({
    queryKey: [...DASH, 'count', 'deviations', 'open', openCodes],
    enabled: enabled && canReadSets && !set.isPending && setError === undefined,
    queryFn: async ({ signal }) => {
      if (openCodes.length === 0) return 0;
      const totals = await Promise.all(
        openCodes.map((statusCode) =>
          http<Paged<unknown>>(qs('/v1/quality-assurance/deviations', { ...COUNT, statusCode }), {
            signal,
          }).then((page) => page.total),
        ),
      );
      return totals.reduce((sum, n) => sum + n, 0);
    },
    staleTime: 30_000,
  });
  return withStatusSetError(query, setError);
}

/** @ui-hook — dashboard overdue deviation total */
export function useDashOverdueDeviationCount(enabled: boolean) {
  return useCount('deviations-overdue', '/v1/quality-assurance/deviations', enabled, { overdueOnly: true });
}

/** @ui-hook — dashboard OOS total (paged list, pageSize 1) */
export function useDashOosCount(enabled: boolean) {
  return useCount('oos', '/v1/quality-control/oos', enabled);
}

/** @ui-hook — dashboard QC queue total */
export function useDashQcQueueCount(enabled: boolean) {
  return useCount('qc-queue', '/v1/quality-control/queue', enabled);
}

/** @ui-hook — dashboard lots currently on hold (lot SystemMeaning HOLD) */
export function useDashHoldLotCount(enabled: boolean) {
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const set = useEntityStatusSet(LOT_ENTITY, enabled && canReadSets);
  const setError = statusSetOutputError(enabled, canReadSets, set);
  const holdCode = set.statuses.find(
    (row) => row.isActive && row.systemMeaning === HOLD_SYSTEM_MEANING,
  )?.code;
  const query = useCount(
    'lots-hold',
    '/v1/inventory/lots',
    enabled && canReadSets && !set.isPending && setError === undefined && holdCode !== undefined,
    holdCode === undefined ? {} : { statusCode: holdCode },
  );
  return withStatusSetError(query, setError);
}

/** @ui-hook — dashboard lot-status bars from paged totals */
export function useDashLotBars(enabled: boolean): {
  readonly bars: readonly DashCountBar[];
  readonly isPending: boolean;
  readonly error: unknown;
} {
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const set = useEntityStatusSet(LOT_ENTITY, enabled && canReadSets);
  const setError = statusSetOutputError(enabled, canReadSets, set);
  const codes = activeNonTerminal(set.statuses).map((row) => row.code);
  const queries = useQueries({
    queries: codes.map((code) => ({
      queryKey: [...DASH, 'lot-bar', code],
      enabled: enabled && canReadSets && !set.isPending && setError === undefined,
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const page = await http<Paged<unknown>>(qs('/v1/inventory/lots', { ...COUNT, statusCode: code }), {
          signal,
        });
        return { code, count: page.total } satisfies DashCountBar;
      },
      staleTime: 30_000,
    })),
  });
  const bars = codes.flatMap((_, index) => {
    const data = queries[index]?.data;
    return data === undefined ? [] : [data];
  });
  const queryError = queries.find((q) => q.error)?.error;
  return {
    bars,
    isPending: setError === undefined && (set.isPending || queries.some((q) => q.isPending)),
    error: setError ?? queryError,
  };
}

/** @ui-hook — dashboard batch mix from a recent page */
export function useDashBatchPipeline(enabled: boolean) {
  return useQuery({
    queryKey: [...DASH, 'batch-pipeline'],
    enabled,
    queryFn: async ({ signal }) => {
      const page = await http<Paged<DashBatchRow>>(qs('/v1/production/batches', SAMPLE), { signal });
      const map = new Map<string, number>();
      for (const row of page.items) map.set(row.statusCode, (map.get(row.statusCode) ?? 0) + 1);
      const bars: DashCountBar[] = [...map.entries()].map(([code, count]) => ({ code, count }));
      return { total: page.total, bars };
    },
    staleTime: 30_000,
  });
}

/** @ui-hook — dashboard recent production batches */
export function useDashRecentBatches(enabled: boolean) {
  return useQuery({
    queryKey: [...DASH, 'recent-batches'],
    enabled,
    queryFn: async ({ signal }) => {
      const page = await http<Paged<DashBatchRow>>(qs('/v1/production/batches', RECENT), { signal });
      return page.items;
    },
    staleTime: 30_000,
  });
}

/** @ui-hook — dashboard recent deviations */
export function useDashRecentDeviations(enabled: boolean) {
  return useQuery({
    queryKey: [...DASH, 'recent-deviations'],
    enabled,
    queryFn: async ({ signal }) => {
      const page = await http<Paged<DashDeviationRow>>(
        qs('/v1/quality-assurance/deviations', { ...RECENT, sort: '-registeredDate' }),
        { signal },
      );
      return page.items;
    },
    staleTime: 30_000,
  });
}
