import type { ColDef } from '@shahyar/data-grid';
import { Badge } from '@shahyar/ui';
import { formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell } from '../../../../shared/list';
import { entityLabel } from '../../../../shared/labels';
import { useEntityStatusSet } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import { batchNumberText, isInitialStatus, PLANNED_BATCH_ENTITY } from '../../../planning';
import type { ProductionBatchSummaryView } from '../../api';

export function useBatchGridColumns(t: (k: string) => string): ColDef<ProductionBatchSummaryView>[] {
  const { statuses } = useEntityStatusSet(PLANNED_BATCH_ENTITY);
  return useMemo(
    () => [
      {
        field: 'batchNumber',
        headerName: t('production.batches.number'),
        sortable: true,
        flex: 1,
        minWidth: 120,
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) => {
          if (p.data === undefined) return null;
          const number = p.data.batchNumber?.trim() ?? '';
          const text = batchNumberText(t, p.data.batchNumber, isInitialStatus(statuses, p.data.statusCode));
          if (number === '') return text;
          return (
            <span dir="ltr" className="font-mono">
              {text}
            </span>
          );
        },
      },
      {
        colId: 'product',
        headerName: t('production.batches.product'),
        flex: 1.6,
        minWidth: 160,
        valueGetter: (p: { data?: ProductionBatchSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          const text = entityLabel(row.productName, row.productCode);
          return text === '' ? emptyCell(null) : text;
        },
      },
      {
        field: 'statusCode',
        headerName: t('production.batches.status'),
        flex: 0.9,
        minWidth: 110,
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'isStarted',
        headerName: t('production.batches.started'),
        flex: 0.6,
        minWidth: 88,
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) => {
          if (p.data === undefined) return null;
          const started = p.data.isStarted;
          return (
            <Badge variant={started ? 'success' : 'secondary'}>{started ? t('app.yes') : t('app.no')}</Badge>
          );
        },
      },
      {
        field: 'lineCode',
        headerName: t('production.batches.line'),
        flex: 0.7,
        minWidth: 88,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.lineCode)}
            </span>
          ),
      },
      {
        field: 'startedAtUtc',
        headerName: t('production.batches.startedAt'),
        flex: 1,
        minWidth: 140,
        valueFormatter: (p: { data?: ProductionBatchSummaryView | undefined }) =>
          emptyCell(formatJalaliDateTime(p.data?.startedAtUtc)),
      },
    ],
    [statuses, t],
  );
}
