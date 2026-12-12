import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit } from '../../../../shared/qty';
import { StatusChip } from '../../../../shared/ui';
import type { LotSummaryView } from '../../api';

export function useLotGridColumns(
  t: (k: string) => string,
  rows: readonly LotSummaryView[] | undefined,
): ColDef<LotSummaryView>[] {
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: (rows ?? []).map((row) => row.itemId) });
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('inventory.lots.number'),
        sortable: true,
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'itemId',
        headerName: t('inventory.lots.item'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'supplierLotNo',
        headerName: t('inventory.lots.supplierLotNo'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.supplierLotNo)}
            </span>
          ),
      },
      {
        field: 'statusCode',
        headerName: t('inventory.lots.status'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'qtyOnHand',
        headerName: t('inventory.lots.qtyOnHand'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined
            ? emptyCell(null)
            : formatQtyWithUnit(p.data.qtyOnHand, nameById(p.data.unitId)),
      },
      {
        field: 'unitId',
        headerName: t('inventory.lots.unit'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'expiryDate',
        headerName: t('inventory.lots.expiryDate'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.expiryDate)),
      },
      {
        field: 'retestDate',
        headerName: t('inventory.lots.retestDate'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.retestDate)),
      },
      {
        field: 'assay',
        headerName: t('inventory.lots.assay'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          emptyCell(p.data === undefined || p.data.assay === null ? null : formatDecimal(p.data.assay)),
      },
      {
        field: 'containerCount',
        headerName: t('inventory.lots.containerCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.containerCount),
      },
    ],
    [itemLabel, nameById, t],
  );
}
