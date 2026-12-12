import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { formatRefKind, useCodeLabel } from '../../../../shared/labels';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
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
        cellRenderer: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatDecimal(p.data.qty)}
            </span>
          ),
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
        cellRenderer: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? null : formatRefKind(label('refKind', p.data.refType), p.data.refNumber),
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
