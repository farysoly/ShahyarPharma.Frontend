import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { GoodsReceiptSummaryView } from '../../api';
import { formatReceivedDate } from '../../formText';

export function useGoodsReceiptGridColumns(
  t: (k: string) => string,
  rows: readonly GoodsReceiptSummaryView[] | undefined,
): ColDef<GoodsReceiptSummaryView>[] {
  const items = rows ?? [];
  const { supplierLabel, purchaseOrderLabel } = useEntityLabels({
    supplierIds: items.map((row) => row.supplierId),
    purchaseOrderIds: items.map((row) => row.purchaseOrderId),
  });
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
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) => {
          if (p.data === undefined) return null;
          const number = p.data.purchaseOrderNumber?.trim();
          const text =
            number !== undefined && number !== '' ? number : purchaseOrderLabel(p.data.purchaseOrderId);
          return (
            <span dir="ltr" className="font-mono">
              {text}
            </span>
          );
        },
      },
      {
        field: 'supplierId',
        headerName: t('receiving.grns.supplier'),
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : supplierLabel(p.data.supplierId),
      },
      {
        field: 'receivedAtUtc',
        headerName: t('receiving.grns.receivedAt'),
        sortable: true,
        valueFormatter: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          formatReceivedDate(p.data?.receivedAtUtc),
      },
      {
        field: 'lineCount',
        headerName: t('receiving.grns.lineCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.lineCount),
      },
      {
        field: 'statusCode',
        headerName: t('receiving.grns.status'),
        cellRenderer: (p: { data?: GoodsReceiptSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
    ],
    [purchaseOrderLabel, supplierLabel, t],
  );
}
