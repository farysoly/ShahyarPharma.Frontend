import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { SpecSummaryView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useSpecGridColumns(t: (k: string) => string): ColDef<SpecSummaryView>[] {
  return useMemo(
    () => [
      {
        colId: 'item',
        headerName: t('masterData.spec.item'),
        valueGetter: (p: { data?: SpecSummaryView | undefined }) => {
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
        valueFormatter: (p: { data?: SpecSummaryView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.version),
      },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: SpecSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: SpecSummaryView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
