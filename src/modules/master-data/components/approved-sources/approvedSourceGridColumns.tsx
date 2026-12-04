import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ApprovedSourceView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useApprovedSourceGridColumns(t: (k: string) => string): ColDef<ApprovedSourceView>[] {
  return useMemo(
    () => [
      {
        colId: 'supplier',
        headerName: t('masterData.asl.supplier'),
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.supplierCode === null || row.supplierCode === ''
            ? row.supplierName
            : `${row.supplierCode} — ${row.supplierName}`;
        },
      },
      {
        colId: 'item',
        headerName: t('masterData.asl.item'),
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.itemCode === null || row.itemCode === ''
            ? row.itemName
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      { field: 'manufacturerName', headerName: t('masterData.asl.manufacturer') },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: ApprovedSourceView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        field: 'validUntil',
        headerName: t('masterData.asl.validUntil'),
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) =>
          p.data?.validUntil === null || p.data?.validUntil === undefined
            ? '—'
            : formatJalaliDate(p.data.validUntil),
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: ApprovedSourceView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
