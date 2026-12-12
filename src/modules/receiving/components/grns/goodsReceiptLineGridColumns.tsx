import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';

import { toIdValue } from '../../../../shared/ids';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import type { GoodsReceiptLineView } from '../../api';

export function useGoodsReceiptLineGridColumns(
  t: (k: string) => string,
  rows: readonly GoodsReceiptLineView[],
): ColDef<GoodsReceiptLineView>[] {
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: rows.map((row) => row.itemId) });
  return useMemo(
    () => [
      {
        field: 'lineNo',
        headerName: t('receiving.grn.lineNo'),
        flex: 0.4,
        minWidth: 48,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.lineNo),
      },
      {
        field: 'poLineNo',
        headerName: t('receiving.grn.poLine'),
        hide: true,
        flex: 0,
        minWidth: 72,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) => {
          const lineNo = p.data?.poLineNo;
          return lineNo === undefined || lineNo === null
            ? emptyCell(null)
            : `${t('picker.line')} ${formatInteger(lineNo)}`;
        },
      },
      {
        colId: 'item',
        headerName: t('receiving.grn.item'),
        flex: 1.6,
        minWidth: 0,
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'supplierLotNo',
        headerName: t('receiving.grn.supplierLotNo'),
        hide: true,
        flex: 0,
        minWidth: 80,
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.supplierLotNo)}
            </span>
          ),
      },
      {
        field: 'manufacturerName',
        headerName: t('receiving.grn.manufacturer'),
        hide: true,
        flex: 0,
        minWidth: 80,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data?.manufacturerName),
      },
      {
        field: 'mfgDate',
        headerName: t('receiving.grn.mfgDate'),
        hide: true,
        flex: 0,
        minWidth: 80,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.mfgDate)),
      },
      {
        field: 'expiryDate',
        headerName: t('receiving.grn.expiryDate'),
        flex: 0.7,
        minWidth: 0,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.expiryDate)),
      },
      {
        field: 'containerCount',
        headerName: t('receiving.grn.containerCount'),
        hide: true,
        flex: 0,
        minWidth: 72,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.containerCount),
      },
      {
        field: 'qtyReceived',
        headerName: t('receiving.grn.qtyReceived'),
        flex: 0.7,
        minWidth: 0,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatDecimal(p.data.qtyReceived)),
      },
      {
        field: 'unitId',
        headerName: t('receiving.grn.unit'),
        flex: 0.5,
        minWidth: 48,
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'qtyPerContainer',
        headerName: t('receiving.grn.qtyPerContainer'),
        hide: true,
        flex: 0,
        minWidth: 72,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(
            p.data === undefined || p.data.qtyPerContainer === null
              ? null
              : formatDecimal(p.data.qtyPerContainer),
          ),
      },
      { field: 'damageNote', headerName: t('receiving.grn.damageNote'), hide: true, flex: 0, minWidth: 80 },
      {
        field: 'inspectionOk',
        headerName: t('receiving.grn.inspectionOk'),
        hide: true,
        flex: 0,
        minWidth: 72,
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
        flex: 1,
        minWidth: 0,
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) => {
          if (p.data === undefined) return null;
          const number = p.data.lotNumber?.trim();
          if (number === undefined || number === '') return emptyCell(null);
          if (p.data.lotId === null) {
            return (
              <span dir="ltr" className="font-mono">
                {number}
              </span>
            );
          }
          return (
            <Link
              to="/inventory/lots/$lotId"
              params={{ lotId: toIdValue(p.data.lotId) }}
              className="underline"
            >
              <span dir="ltr" className="font-mono">
                {number}
              </span>
            </Link>
          );
        },
      },
      {
        field: 'poLineRemainingQty',
        headerName: t('receiving.grn.poRemaining'),
        hide: true,
        flex: 0,
        minWidth: 72,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(
            p.data?.poLineRemainingQty === undefined || p.data.poLineRemainingQty === null
              ? null
              : formatDecimal(p.data.poLineRemainingQty),
          ),
      },
    ],
    [itemLabel, nameById, t],
  );
}
