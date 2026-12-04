import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { PurchaseOrderLineView } from '../../api';

export function usePurchaseOrderLineGridColumns(t: (k: string) => string): ColDef<PurchaseOrderLineView>[] {
  return useMemo(
    () => [
      {
        field: 'itemId',
        headerName: t('purchasing.order.item'),
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'qty',
        headerName: t('purchasing.order.qty'),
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
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'unitPrice',
        headerName: t('purchasing.order.unitPrice'),
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined || p.data.unitPrice === null ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.unitPrice)}
            </span>
          ),
      },
      {
        field: 'receivedQty',
        headerName: t('purchasing.order.receivedQty'),
        cellRenderer: (p: { data?: PurchaseOrderLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.receivedQty)}
            </span>
          ),
      },
    ],
    [t],
  );
}
