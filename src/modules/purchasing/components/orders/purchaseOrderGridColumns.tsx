import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { PurchaseOrderSummaryView } from '../../api';
import { statusLabel } from '../../statusLabel';

export function usePurchaseOrderGridColumns(t: (k: string) => string): ColDef<PurchaseOrderSummaryView>[] {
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
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.supplierId)}
            </span>
          ),
      },
      {
        field: 'expectedDate',
        headerName: t('purchasing.orders.expectedDate'),
        valueGetter: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          formatJalaliDate(p.data?.expectedDate),
      },
      {
        field: 'statusCode',
        headerName: t('purchasing.orders.status'),
        cellRenderer: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {statusLabel(p.data.statusName, p.data.statusCode)}
            </span>
          ),
      },
      {
        colId: 'modifiedAtUtc',
        headerName: t('purchasing.orders.modifiedAt'),
        valueGetter: (p: { data?: PurchaseOrderSummaryView | undefined }) =>
          formatJalaliDateTime(p.data?.audit.modifiedAtUtc),
      },
    ],
    [t],
  );
}
