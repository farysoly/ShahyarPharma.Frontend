import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import { useCodeLabel } from '../../../../shared/labels';
import { emptyCell, gridEditColumn } from '../../../../shared/list';
import type { ItemSummaryView } from '../../api';

export function useItemGridColumns(
  t: (k: string) => string,
  onEdit: (row: ItemSummaryView) => void,
): ColDef<ItemSummaryView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        sortable: true,
        flex: 0.8,
        minWidth: 96,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.code)}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), sortable: true, flex: 1.6, minWidth: 140 },
      {
        field: 'itemTypeCode',
        headerName: t('masterData.item.type'),
        flex: 1,
        minWidth: 110,
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) => {
          const row = p.data;
          if (row === undefined) return emptyCell(null);
          const code = row.itemTypeCode;
          if (code === null || code === '') return emptyCell(null);
          return label('itemType', code);
        },
      },
      {
        field: 'baseUnitCode',
        headerName: t('masterData.item.baseUnit'),
        flex: 0.8,
        minWidth: 88,
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) => {
          if (p.data === undefined) return null;
          const name = p.data.baseUnitName?.trim();
          if (name !== undefined && name !== '') return name;
          return emptyCell(p.data.baseUnitCode);
        },
      },
      {
        field: 'isActive',
        headerName: t('masterData.status'),
        flex: 0.7,
        minWidth: 96,
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      gridEditColumn(t, onEdit),
    ],
    [label, onEdit, t],
  );
}
