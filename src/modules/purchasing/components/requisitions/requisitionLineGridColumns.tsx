import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { PurchaseRequisitionLineView } from '../../api';

export function useRequisitionLineGridColumns(
  t: (k: string) => string,
): ColDef<PurchaseRequisitionLineView>[] {
  return useMemo(
    () => [
      {
        field: 'itemId',
        headerName: t('purchasing.requisition.item'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'qty',
        headerName: t('purchasing.requisition.qty'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.qty)}
            </span>
          ),
      },
      {
        field: 'unitId',
        headerName: t('purchasing.requisition.unit'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'needByDate',
        headerName: t('purchasing.requisition.needByDate'),
        valueGetter: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          formatJalaliDate(p.data?.needByDate),
      },
      {
        field: 'suggestedSupplierId',
        headerName: t('purchasing.requisition.suggestedSupplier'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined || p.data.suggestedSupplierId === null ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.suggestedSupplierId)}
            </span>
          ),
      },
    ],
    [t],
  );
}
