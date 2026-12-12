import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { formatRefKind, useCodeLabel } from '../../../../shared/labels';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit } from '../../../../shared/qty';
import type { StockTransactionView } from '../../api';

export function useLotTransactionGridColumns(t: (k: string) => string): ColDef<StockTransactionView>[] {
  const { label } = useCodeLabel();
  const { nameById } = useUnitName();
  return useMemo(
    () => [
      {
        colId: 'typeCode',
        headerName: t('inventory.lot.txType'),
        valueGetter: (p: { data?: StockTransactionView | undefined }) => {
          const code = p.data?.typeCode.trim() ?? '';
          if (code === '') return emptyCell(null);
          return label('stockTx', code);
        },
      },
      {
        field: 'qty',
        headerName: t('inventory.lot.txQty'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? '' : formatQtyWithUnit(p.data.qty, nameById(p.data.unitId)),
      },
      {
        field: 'unitId',
        headerName: t('inventory.lots.unit'),
        cellRenderer: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        colId: 'ref',
        headerName: t('inventory.lot.txRef'),
        valueGetter: (p: { data?: StockTransactionView | undefined }) => {
          if (p.data === undefined) return emptyCell(null);
          return formatRefKind(label('refKind', p.data.refType), p.data.refNumber);
        },
        cellRenderer: (p: { data?: StockTransactionView | undefined }) => {
          if (p.data === undefined) return null;
          const kind = label('refKind', p.data.refType);
          const number = p.data.refNumber?.trim() ?? '';
          if (number === '') return kind;
          return (
            <span>
              {kind}{' '}
              <span dir="ltr" className="font-mono">
                {number}
              </span>
            </span>
          );
        },
      },
      {
        field: 'occurredAtUtc',
        headerName: t('inventory.lot.txTime'),
        valueFormatter: (p: { data?: StockTransactionView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDateTime(p.data.occurredAtUtc)),
      },
      { field: 'reason', headerName: t('inventory.opening.reason') },
    ],
    [label, nameById, t],
  );
}
