import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { GoodsReceiptLineView } from '../../api';

export function useGoodsReceiptLineGridColumns(t: (k: string) => string): ColDef<GoodsReceiptLineView>[] {
  const dash = '—';
  return useMemo(
    () => [
      {
        field: 'poLineId',
        headerName: t('receiving.grn.poLine'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.poLineId)}
            </span>
          ),
      },
      {
        colId: 'item',
        headerName: t('receiving.grn.item'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'supplierLotNo',
        headerName: t('receiving.grn.supplierLotNo'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.supplierLotNo ?? dash}
            </span>
          ),
      },
      { field: 'manufacturerName', headerName: t('receiving.grn.manufacturer') },
      {
        field: 'mfgDate',
        headerName: t('receiving.grn.mfgDate'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.mfgDate),
      },
      {
        field: 'expiryDate',
        headerName: t('receiving.grn.expiryDate'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.expiryDate),
      },
      {
        field: 'containerCount',
        headerName: t('receiving.grn.containerCount'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.containerCount),
      },
      {
        field: 'qtyReceived',
        headerName: t('receiving.grn.qtyReceived'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.qtyReceived),
      },
      {
        field: 'unitId',
        headerName: t('receiving.grn.unit'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'qtyPerContainer',
        headerName: t('receiving.grn.qtyPerContainer'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined || p.data.qtyPerContainer === null
            ? dash
            : formatDecimal(p.data.qtyPerContainer),
      },
      { field: 'damageNote', headerName: t('receiving.grn.damageNote') },
      {
        field: 'inspectionOk',
        headerName: t('receiving.grn.inspectionOk'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined
            ? ''
            : p.data.inspectionOk
              ? t('receiving.grn.inspectionOk')
              : t('receiving.grn.inspectionNotOk'),
      },
      {
        field: 'lotNumber',
        headerName: t('receiving.grn.lotNumber'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lotNumber ?? dash}
            </span>
          ),
      },
      {
        field: 'poLineRemainingQty',
        headerName: t('receiving.grn.poRemaining'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data?.poLineRemainingQty === undefined || p.data.poLineRemainingQty === null
            ? dash
            : formatDecimal(p.data.poLineRemainingQty),
      },
    ],
    [t],
  );
}
