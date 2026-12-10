import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { MaterialRequestSummaryView } from '../../api';

export function useRequestGridColumns(
  t: (k: string) => string,
  rows: readonly MaterialRequestSummaryView[] | undefined,
): ColDef<MaterialRequestSummaryView>[] {
  const { itemLabel } = useEntityLabels({
    itemIds: (rows ?? []).map((row) => row.productId),
  });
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
          p.data === undefined ? null : itemLabel(p.data.productId),
      },
      {
        field: 'statusCode',
        headerName: t('inventory.requests.status'),
        cellRenderer: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        colId: 'created',
        headerName: t('inventory.requests.createdAt'),
        valueFormatter: (p: { data?: MaterialRequestSummaryView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.audit.createdAtUtc),
      },
    ],
    [itemLabel, t],
  );
}
