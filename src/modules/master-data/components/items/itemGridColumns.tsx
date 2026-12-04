import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import type { ItemSummaryView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useItemGridColumns(t: (k: string) => string): ColDef<ItemSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        sortable: true,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code ?? ''}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), sortable: true },
      {
        field: 'itemTypeCode',
        headerName: t('masterData.item.type'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.itemTypeCode ?? ''}
            </span>
          ),
      },
      {
        field: 'baseUnitCode',
        headerName: t('masterData.item.baseUnit'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.baseUnitCode ?? ''}
            </span>
          ),
      },
      {
        field: 'isActive',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: ItemSummaryView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
