import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, gridEditColumn, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { BomSummaryView } from '../../api';

export function useBomGridColumns(
  t: (k: string) => string,
  onEdit: (row: BomSummaryView) => void,
): ColDef<BomSummaryView>[] {
  const { nameByCode } = useUnitName();
  return useMemo(
    () => [
      {
        colId: 'item',
        headerName: t('masterData.bom.item'),
        flex: 1.8,
        minWidth: 180,
        valueGetter: (p: { data?: BomSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.itemCode === null || row.itemCode === ''
            ? emptyCell(row.itemName)
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      {
        field: 'version',
        headerName: t('masterData.version'),
        flex: 0.5,
        minWidth: 72,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.version),
      },
      {
        colId: 'baseQuantity',
        headerName: t('masterData.bom.baseQuantity'),
        flex: 0.9,
        minWidth: 110,
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: BomSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const qty = row.baseQuantity === null ? emptyCell(null) : formatDecimal(row.baseQuantity);
          return (
            <span>
              {qty} {nameByCode(row.unitCode)}
            </span>
          );
        },
      },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        flex: 0.8,
        minWidth: 110,
        cellRenderer: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'effectiveFrom',
        headerName: t('masterData.bom.effectiveFrom'),
        flex: 0.9,
        minWidth: 110,
        valueGetter: (p: { data?: BomSummaryView | undefined }) =>
          p.data?.effectiveFrom === null || p.data?.effectiveFrom === undefined
            ? emptyCell(null)
            : formatJalaliDate(p.data.effectiveFrom),
      },
      gridEditColumn(t, onEdit),
    ],
    [nameByCode, onEdit, t],
  );
}
