import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import type { PurchaseRequisitionLineView } from '../../api';

export function useRequisitionLineGridColumns(
  t: (k: string) => string,
  rows: readonly PurchaseRequisitionLineView[],
): ColDef<PurchaseRequisitionLineView>[] {
  const { nameById } = useUnitName();
  const { itemLabel, supplierLabel } = useEntityLabels({
    itemIds: rows.map((row) => row.itemId),
    supplierIds: rows.flatMap((row) => (row.suggestedSupplierId === null ? [] : [row.suggestedSupplierId])),
  });
  return useMemo(
    () => [
      {
        field: 'itemId',
        headerName: t('purchasing.requisition.item'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'qty',
        headerName: t('purchasing.requisition.qty'),
        cellClass: numericCellClass,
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
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'needByDate',
        headerName: t('purchasing.requisition.needByDate'),
        valueGetter: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          emptyCell(formatJalaliDate(p.data?.needByDate)),
      },
      {
        field: 'suggestedSupplierId',
        headerName: t('purchasing.requisition.suggestedSupplier'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined || p.data.suggestedSupplierId === null
            ? null
            : supplierLabel(p.data.suggestedSupplierId),
      },
    ],
    [itemLabel, nameById, supplierLabel, t],
  );
}
