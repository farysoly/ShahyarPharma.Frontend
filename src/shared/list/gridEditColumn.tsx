import type { ColDef } from '@shahyar/data-grid';

import { GridEditButton } from './GridEditButton';

export function gridEditColumn<T>(t: (k: string) => string, onEdit: (row: T) => void): ColDef<T> {
  return {
    colId: 'actions',
    headerName: t('list.actions'),
    sortable: false,
    flex: 0,
    minWidth: 96,
    cellClass: 'ag-cell-actions',
    cellRenderer: (p: { data?: T | undefined }) => {
      const row = p.data;
      if (row === undefined) return null;
      return (
        <GridEditButton
          onClick={() => {
            onEdit(row);
          }}
        />
      );
    },
  };
}
