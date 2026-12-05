import { useQueries, useQuery } from '@tanstack/react-query';

import { http } from '@shahyar/api';

const DASH = ['dashboard'] as const;
const COUNT = { page: 1, pageSize: 1 } as const;
const RECENT = { page: 1, pageSize: 5, sort: '-id' } as const;
const SAMPLE = { page: 1, pageSize: 50, sort: '-id' } as const;

const LOT_BAR_CODES = ['QUARANTINE', 'RELEASED', 'ON_HOLD', 'REJECTED'] as const;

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

/** @ui-hook — dashboard deviation total (paged list, pageSize 1) */
export function useDashDeviationCount(enabled: boolean) {
  return useCount('deviations', '/v1/quality-assurance/deviations', enabled);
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

/** @ui-hook — dashboard lots currently on hold */
export function useDashHoldLotCount(enabled: boolean) {
  return useCount('lots-hold', '/v1/inventory/lots', enabled, { statusCode: 'ON_HOLD' });
}

/** @ui-hook — dashboard lot-status bars from paged totals */
export function useDashLotBars(enabled: boolean) {
  return useQueries({
    queries: LOT_BAR_CODES.map((code) => ({
      queryKey: [...DASH, 'lot-bar', code],
      enabled,
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const page = await http<Paged<unknown>>(qs('/v1/inventory/lots', { ...COUNT, statusCode: code }), {
          signal,
        });
        return { code, count: page.total } satisfies DashCountBar;
      },
      staleTime: 30_000,
    })),
  });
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
