import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { LotSummaryView } from '../../api';

export function useLotGridColumns(t: (k: string) => string): ColDef<LotSummaryView>[] {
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
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'supplierLotNo',
        headerName: t('inventory.lots.supplierLotNo'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.supplierLotNo ?? ''}
            </span>
          ),
      },
      {
        field: 'statusCode',
        headerName: t('inventory.lots.status'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        field: 'qtyOnHand',
        headerName: t('inventory.lots.qtyOnHand'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.qtyOnHand),
      },
      {
        field: 'unitId',
        headerName: t('inventory.lots.unit'),
        cellRenderer: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'expiryDate',
        headerName: t('inventory.lots.expiryDate'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.expiryDate),
      },
      {
        field: 'retestDate',
        headerName: t('inventory.lots.retestDate'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.retestDate),
      },
      {
        field: 'assay',
        headerName: t('inventory.lots.assay'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined || p.data.assay === null ? '' : formatDecimal(p.data.assay),
      },
      {
        field: 'containerCount',
        headerName: t('inventory.lots.containerCount'),
        valueFormatter: (p: { data?: LotSummaryView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.containerCount),
      },
    ],
    [t],
  );
}
