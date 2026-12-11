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
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.lineNo),
      },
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
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'supplierLotNo',
        headerName: t('receiving.grn.supplierLotNo'),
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
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data?.manufacturerName),
      },
      {
        field: 'mfgDate',
        headerName: t('receiving.grn.mfgDate'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.mfgDate)),
      },
      {
        field: 'expiryDate',
        headerName: t('receiving.grn.expiryDate'),
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.expiryDate)),
      },
      {
        field: 'containerCount',
        headerName: t('receiving.grn.containerCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.containerCount),
      },
      {
        field: 'qtyReceived',
        headerName: t('receiving.grn.qtyReceived'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatDecimal(p.data.qtyReceived)),
      },
      {
        field: 'unitId',
        headerName: t('receiving.grn.unit'),
        cellRenderer: (p: { data?: GoodsReceiptLineView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'qtyPerContainer',
        headerName: t('receiving.grn.qtyPerContainer'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: GoodsReceiptLineView | undefined }) =>
          emptyCell(
            p.data === undefined || p.data.qtyPerContainer === null
              ? null
              : formatDecimal(p.data.qtyPerContainer),
          ),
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
