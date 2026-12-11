import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { entityLabel } from '../../../../shared/labels';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import type { PurchaseRequisitionLineView } from '../../api';

function hasText(value: string | null | undefined): boolean {
  return (value?.trim() ?? '') !== '';
}

function itemDisplay(
  row: PurchaseRequisitionLineView,
  itemLabel: (id: number | null | undefined) => string,
): string {
  if (hasText(row.itemName)) {
    return entityLabel(row.itemName, row.itemCode);
  }

  return itemLabel(row.itemId);
}

function supplierDisplay(
  row: PurchaseRequisitionLineView,
  supplierLabel: (id: number | null | undefined) => string,
): string | null {
  if (row.suggestedSupplierId === null) {
    return null;
  }

  if (hasText(row.suggestedSupplierName)) {
    return entityLabel(row.suggestedSupplierName);
  }

  return supplierLabel(row.suggestedSupplierId);
}

export function useRequisitionLineGridColumns(
  t: (k: string) => string,
  rows: readonly PurchaseRequisitionLineView[],
): ColDef<PurchaseRequisitionLineView>[] {
  const { nameById } = useUnitName();
  const { itemLabel, supplierLabel } = useEntityLabels({
    itemIds: rows.filter((row) => !hasText(row.itemName)).map((row) => row.itemId),
    supplierIds: rows.flatMap((row) =>
      row.suggestedSupplierId === null || hasText(row.suggestedSupplierName)
        ? []
        : [row.suggestedSupplierId],
    ),
  });
  return useMemo(
    () => [
      {
        field: 'itemId',
        headerName: t('purchasing.requisition.item'),
        cellRenderer: (p: { data?: PurchaseRequisitionLineView | undefined }) =>
          p.data === undefined ? null : itemDisplay(p.data, itemLabel),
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
          p.data === undefined ? null : supplierDisplay(p.data, supplierLabel),
      },
    ],
    [itemLabel, nameById, supplierLabel, t],
  );
}
