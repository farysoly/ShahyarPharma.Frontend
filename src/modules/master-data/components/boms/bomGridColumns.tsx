import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { BomSummaryView } from '../../api';
import { DataSourceBadge } from '../DataSourceBadge';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useBomGridColumns(t: (k: string) => string): ColDef<BomSummaryView>[] {
  return useMemo(
    () => [
      {
        colId: 'item',
        headerName: t('masterData.bom.item'),
        valueGetter: (p: { data?: BomSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.itemCode === null || row.itemCode === ''
            ? row.itemName
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      {
        field: 'version',
        headerName: t('masterData.version'),
        valueFormatter: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.version),
      },
      {
        colId: 'baseQuantity',
        headerName: t('masterData.bom.baseQuantity'),
        cellRenderer: (p: { data?: BomSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const qty = row.baseQuantity === null ? '—' : formatDecimal(row.baseQuantity);
          return (
            <span>
              {qty}{' '}
              <span dir="ltr" className="font-mono">
                {row.unitCode ?? ''}
              </span>
            </span>
          );
        },
      },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        field: 'effectiveFrom',
        headerName: t('masterData.bom.effectiveFrom'),
        valueGetter: (p: { data?: BomSummaryView | undefined }) =>
          p.data?.effectiveFrom === null || p.data?.effectiveFrom === undefined
            ? '—'
            : formatJalaliDate(p.data.effectiveFrom),
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
      {
        colId: 'dataSource',
        headerName: t('masterData.dataSource'),
        cellRenderer: (p: { data?: BomSummaryView | undefined }) =>
          p.data === undefined ? null : <DataSourceBadge dataSourceCode={p.data.dataSourceCode} />,
      },
    ],
    [t],
  );
}
