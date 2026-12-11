import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatJalaliDate } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { entityLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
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
              {p.data.batchNumber}
            </span>
          ),
      },
      {
        field: 'productId',
        headerName: t('finishedGoods.lots.product'),
        valueFormatter: (p: { data?: FgLotView | undefined }) =>
          p.data === undefined ? '' : entityLabel(p.data.productName, p.data.productCode),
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
        valueFormatter: (p: { data?: FgLotView | undefined }) =>
          emptyCell(
            p.data === undefined || p.data.expiryDate === null || p.data.expiryDate === ''
              ? null
              : formatJalaliDate(p.data.expiryDate),
          ),
      },
      {
        field: 'qty',
        headerName: t('finishedGoods.lots.qty'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: FgLotView | undefined }) => emptyCell(formatDecimal(p.data?.qty)),
      },
      {
        field: 'qtyOnHand',
        headerName: t('finishedGoods.lots.qtyOnHand'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: FgLotView | undefined }) =>
          emptyCell(
            p.data === undefined || p.data.qtyOnHand === null || p.data.qtyOnHand === ''
              ? null
              : formatDecimal(p.data.qtyOnHand),
          ),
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
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
    ],
    [t],
  );
}
