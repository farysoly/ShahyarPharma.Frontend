import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import { usePickerUnits } from '../../../../shared/pickers';
import type { ItemSummaryView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useItemGridColumns(t: (k: string) => string): ColDef<ItemSummaryView>[] {
  const itemTypeLabel = useLookupLabels('itemTypes');
  const units = usePickerUnits();
  const unitLabel = useMemo(() => {
    const map = new Map((units.data?.items ?? []).map((u) => [u.code, u.nameFa]));
    return (code: string) => map.get(code) ?? code;
  }, [units.data]);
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
        valueFormatter: (p: { data?: ItemSummaryView | undefined }) => {
          const code = p.data?.itemTypeCode;
          return code === null || code === undefined || code === '' ? '' : itemTypeLabel(code);
        },
      },
      {
        field: 'baseUnitCode',
        headerName: t('masterData.item.baseUnit'),
        valueFormatter: (p: { data?: ItemSummaryView | undefined }) => {
          const code = p.data?.baseUnitCode;
          return code === null || code === undefined || code === '' ? '' : unitLabel(code);
        },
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
    [t, itemTypeLabel, unitLabel],
  );
}
