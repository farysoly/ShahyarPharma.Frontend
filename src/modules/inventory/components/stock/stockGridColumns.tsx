import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { formatContainerLabel, useCodeLabel } from '../../../../shared/labels';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { StockReportRowView } from '../../api';

export function useStockGridColumns(
  t: (k: string) => string,
  rows: readonly StockReportRowView[] | undefined,
): ColDef<StockReportRowView>[] {
  const { label } = useCodeLabel();
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: (rows ?? []).map((row) => row.itemId) });
  return useMemo(
    () => [
      {
        field: 'lotNumber',
        headerName: t('inventory.stock.lot'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lotNumber}
            </span>
          ),
      },
      {
        field: 'itemId',
        headerName: t('inventory.stock.item'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'lotStatusCode',
        headerName: t('inventory.stock.status'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.lotStatusCode} />,
      },
      {
        colId: 'containerNo',
        headerName: t('inventory.stock.container'),
        cellClass: numericCellClass,
        valueGetter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined || p.data.containerNo === null
            ? emptyCell(null)
            : formatContainerLabel(t('inventory.stock.container'), p.data.containerNo),
      },
      {
        field: 'locationCode',
        headerName: t('inventory.stock.location'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.locationCode)}
            </span>
          ),
      },
      {
        field: 'zoneCode',
        headerName: t('inventory.locations.zone'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const code = row.zoneCode;
          if (code === null || code === '') return emptyCell(null);
          return label('zone', code);
        },
      },
      {
        field: 'qty',
        headerName: t('inventory.stock.qty'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span>
              {formatDecimal(p.data.qty)} {nameById(p.data.unitId)}
            </span>
          ),
      },
      {
        colId: 'expiryDate',
        headerName: t('inventory.stock.expiry'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) => {
          if (p.data === undefined) return null;
          return <span>{emptyCell(formatJalaliDate(p.data.expiryDate))}</span>;
        },
      },
      {
        colId: 'retestDate',
        headerName: t('inventory.stock.retest'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) => {
          if (p.data === undefined) return null;
          return <span>{emptyCell(formatJalaliDate(p.data.retestDate))}</span>;
        },
      },
      {
        colId: 'fefoOrder',
        headerName: t('inventory.stock.fefoOrder'),
        cellClass: numericCellClass,
        valueGetter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined || p.data.fefoOrder === null
            ? emptyCell(null)
            : formatInteger(p.data.fefoOrder),
      },
    ],
    [itemLabel, label, nameById, t],
  );
}
