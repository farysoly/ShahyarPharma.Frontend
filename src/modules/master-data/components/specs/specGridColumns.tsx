import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { StatusChip } from '../../../../shared/ui';
import type { SpecSummaryView } from '../../api';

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
            ? emptyCell(row.itemName)
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      {
        field: 'version',
        headerName: t('masterData.version'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: SpecSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.version),
      },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: SpecSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
    ],
    [t],
  );
}
