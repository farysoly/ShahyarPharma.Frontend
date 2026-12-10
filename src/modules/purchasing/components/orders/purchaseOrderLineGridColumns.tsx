import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import type { PurchaseOrderLineView } from '../../api';

export function usePurchaseOrderLineGridColumns(
  t: (k: string) => string,
  rows: readonly PurchaseOrderLineView[],
): ColDef<PurchaseOrderLineView>[] {
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: rows.map((row) => row.itemId) });
  return useMemo(
    () => [
      {
        field: 'itemId',
        headerName: t('purchasing.order.item'),
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'qty',
        headerName: t('purchasing.order.qty'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.qty)}
            </span>
          ),
      },
      {
        field: 'unitId',
        headerName: t('purchasing.order.unit'),
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'unitPrice',
        headerName: t('purchasing.order.unitPrice'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined || p.data.unitPrice === null ? (
            emptyCell(null)
          ) : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.unitPrice)}
            </span>
          ),
      },
      {
        field: 'receivedQty',
        headerName: t('purchasing.order.receivedQty'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.receivedQty)}
            </span>
          ),
      },
    ],
    [itemLabel, nameById, t],
  );
}
