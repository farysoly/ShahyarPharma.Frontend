import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell } from '../../../../shared/list';
import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { PurchaseOrderSummaryView } from '../../api';

export function usePurchaseOrderGridColumns(
  t: (k: string) => string,
  rows: readonly PurchaseOrderSummaryView[] | undefined,
): ColDef<PurchaseOrderSummaryView>[] {
  const { supplierLabel } = useEntityLabels({
    supplierIds: (rows ?? []).map((row) => row.supplierId),
  });
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('purchasing.orders.number'),
        sortable: true,
        cellRenderer: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'supplierId',
        headerName: t('purchasing.orders.supplier'),
        cellRenderer: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          p.data === undefined ? null : supplierLabel(p.data.supplierId),
      },
      {
        field: 'expectedDate',
        headerName: t('purchasing.orders.expectedDate'),
        valueGetter: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          emptyCell(formatJalaliDate(p.data?.expectedDate)),
      },
      {
        field: 'statusCode',
        headerName: t('purchasing.orders.status'),
        cellRenderer: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        colId: 'modifiedAtUtc',
        headerName: t('purchasing.orders.modifiedAt'),
        valueGetter: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          formatJalaliDateTime(p.data?.audit.modifiedAtUtc),
      },
    ],
    [supplierLabel, t],
  );
}
