import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { StockTransactionView } from '../../api';

export function useLotTransactionGridColumns(t: (k: string) => string): ColDef<StockTransactionView>[] {
  return useMemo(
    () => [
      {
        field: 'typeCode',
        headerName: t('inventory.lot.txType'),
        cellRenderer: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.typeCode}
            </span>
          ),
      },
      {
        field: 'qty',
        headerName: t('inventory.lot.txQty'),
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
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        colId: 'ref',
        headerName: t('inventory.lot.txRef'),
        cellRenderer: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {`${p.data.refType}/${formatInteger(p.data.refId)}`}
            </span>
          ),
      },
      {
        field: 'occurredAtUtc',
        headerName: t('inventory.lot.txTime'),
        valueFormatter: (p: { data?: StockTransactionView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.occurredAtUtc),
      },
      { field: 'reason', headerName: t('inventory.opening.reason') },
    ],
    [t],
  );
}
