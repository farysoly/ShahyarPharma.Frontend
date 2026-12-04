import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ProductionBatchSummaryView } from '../../api';

export function useBatchGridColumns(t: (k: string) => string): ColDef<ProductionBatchSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'batchNumber',
        headerName: t('production.batches.number'),
        sortable: true,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.batchNumber ?? ''}
            </span>
          ),
      },
      {
        field: 'productId',
        headerName: t('production.batches.product'),
        valueFormatter: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.productId),
      },
      {
        field: 'statusCode',
        headerName: t('production.batches.status'),
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive label={p.data.statusCode} />,
      },
      {
        field: 'isStarted',
        headerName: t('production.batches.started'),
        valueFormatter: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data?.isStarted === true ? t('production.batches.started') : '',
      },
      {
        field: 'lineCode',
        headerName: t('production.batches.line'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lineCode ?? ''}
            </span>
          ),
      },
      {
        field: 'startedAtUtc',
        headerName: t('production.batches.startedAt'),
        valueFormatter: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          formatJalaliDateTime(p.data?.startedAtUtc),
      },
    ],
    [t],
  );
}
