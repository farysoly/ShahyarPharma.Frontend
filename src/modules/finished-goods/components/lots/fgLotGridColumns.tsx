import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';

import type { FgLotView } from '../../api';

export function useFgLotGridColumns(t: (k: string) => string): ColDef<FgLotView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('finishedGoods.lots.number'),
        sortable: true,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: FgLotView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'batchNumber',
        headerName: t('finishedGoods.lots.batch'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: FgLotView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.batchNumber ?? formatInteger(p.data.plannedBatchId)}
            </span>
          ),
      },
      {
        field: 'productId',
        headerName: t('finishedGoods.lots.product'),
        valueFormatter: (p: { data?: FgLotView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.productId),
      },
      {
        field: 'mfgDate',
        headerName: t('finishedGoods.lots.mfgDate'),
        cellRenderer: (p: { data?: FgLotView | undefined }) => {
          if (p.data === undefined) return null;
          if (p.data.mfgDate === null || p.data.mfgDate === '') {
            return <Badge variant="warning">{t('finishedGoods.lots.mfgMissing')}</Badge>;
          }
          return formatJalaliDate(p.data.mfgDate);
        },
      },
      {
        field: 'expiryDate',
        headerName: t('finishedGoods.lots.expiryDate'),
        valueFormatter: (p: { data?: FgLotView | undefined }) => formatJalaliDate(p.data?.expiryDate),
      },
      {
        field: 'qty',
        headerName: t('finishedGoods.lots.qty'),
        valueFormatter: (p: { data?: FgLotView | undefined }) => formatDecimal(p.data?.qty),
      },
      {
        field: 'locationCode',
        headerName: t('finishedGoods.lots.location'),
        cellClass: 'font-mono',
      },
      {
        field: 'statusCode',
        headerName: t('finishedGoods.lots.status'),
        cellRenderer: (p: { data?: FgLotView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive label={p.data.statusCode} />,
      },
    ],
    [t],
  );
}
