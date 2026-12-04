import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { StockReportRowView } from '../../api';

export function useStockGridColumns(t: (k: string) => string): ColDef<StockReportRowView>[] {
  const dash = '—';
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
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'lotStatusCode',
        headerName: t('inventory.stock.status'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lotStatusCode}
            </span>
          ),
      },
      {
        field: 'containerNo',
        headerName: t('inventory.stock.container'),
        valueFormatter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined || p.data.containerNo === null ? dash : formatInteger(p.data.containerNo),
      },
      {
        field: 'locationCode',
        headerName: t('inventory.stock.location'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.locationCode ?? dash}
            </span>
          ),
      },
      {
        field: 'zoneCode',
        headerName: t('inventory.locations.zone'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.zoneCode ?? dash}
            </span>
          ),
      },
      {
        field: 'qty',
        headerName: t('inventory.stock.qty'),
        cellRenderer: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {`${formatDecimal(p.data.qty)} / ${formatInteger(p.data.unitId)}`}
            </span>
          ),
      },
      {
        field: 'expiryDate',
        headerName: t('inventory.stock.expiry'),
        valueFormatter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.expiryDate),
      },
      {
        field: 'retestDate',
        headerName: t('inventory.stock.retest'),
        valueFormatter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.retestDate),
      },
      {
        field: 'fefoOrder',
        headerName: t('inventory.stock.fefoOrder'),
        valueFormatter: (p: { data?: StockReportRowView | undefined }) =>
          p.data === undefined || p.data.fefoOrder === null ? '' : formatInteger(p.data.fefoOrder),
      },
    ],
    [t],
  );
}
