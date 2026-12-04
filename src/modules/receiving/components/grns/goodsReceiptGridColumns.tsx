import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { GoodsReceiptSummaryView } from '../../api';

export function useGoodsReceiptGridColumns(t: (k: string) => string): ColDef<GoodsReceiptSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('receiving.grns.number'),
        sortable: true,
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'purchaseOrder',
        headerName: t('receiving.grns.purchaseOrder'),
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.purchaseOrderNumber ?? formatInteger(p.data.purchaseOrderId)}
            </span>
          ),
      },
      {
        field: 'supplierId',
        headerName: t('receiving.grns.supplier'),
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.supplierId)}
            </span>
          ),
      },
      {
        field: 'receivedAtUtc',
        headerName: t('receiving.grns.receivedAt'),
        sortable: true,
        valueFormatter: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.receivedAtUtc),
      },
      {
        field: 'lineCount',
        headerName: t('receiving.grns.lineCount'),
        valueFormatter: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.lineCount),
      },
      {
        field: 'statusCode',
        headerName: t('receiving.grns.status'),
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
    ],
    [t],
  );
}
