import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { MaterialRequestSummaryView } from '../../api';

export function useRequestGridColumns(t: (k: string) => string): ColDef<MaterialRequestSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('inventory.requests.number'),
        cellRenderer: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'batch',
        headerName: t('inventory.requests.batch'),
        cellRenderer: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.batchNumber ?? formatInteger(p.data.plannedBatchId)}
            </span>
          ),
      },
      {
        field: 'productId',
        headerName: t('inventory.requests.product'),
        cellRenderer: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.productId)}
            </span>
          ),
      },
      {
        field: 'statusCode',
        headerName: t('inventory.requests.status'),
        cellRenderer: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        colId: 'created',
        headerName: t('inventory.requests.createdAt'),
        valueFormatter: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.audit.createdAtUtc),
      },
    ],
    [t],
  );
}
