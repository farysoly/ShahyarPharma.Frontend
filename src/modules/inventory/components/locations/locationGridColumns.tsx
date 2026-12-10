import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import { useCodeLabel } from '../../../../shared/labels';
import { emptyCell, gridEditColumn } from '../../../../shared/list';
import type { LocationView } from '../../api';

export function useLocationGridColumns(
  t: (k: string) => string,
  onEdit: (row: LocationView) => void,
): ColDef<LocationView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('inventory.locations.code'),
        sortable: true,
        flex: 0.8,
        minWidth: 96,
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.code)}
            </span>
          ),
      },
      {
        field: 'name',
        headerName: t('inventory.locations.name'),
        sortable: true,
        flex: 1.5,
        minWidth: 140,
      },
      {
        field: 'zoneCode',
        headerName: t('inventory.locations.zone'),
        flex: 1,
        minWidth: 110,
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : emptyCell(label('zone', p.data.zoneCode)),
      },
      {
        field: 'storageConditionCode',
        headerName: t('inventory.locations.storageCondition'),
        flex: 1.1,
        minWidth: 120,
        cellRenderer: (p: { data?: LocationView | undefined }) => {
          const row = p.data;
          if (row === undefined) return emptyCell(null);
          const code = row.storageConditionCode;
          if (code === null || code === '') return emptyCell(null);
          return label('storage', code);
        },
      },
      {
        field: 'isActive',
        headerName: t('inventory.locations.active'),
        flex: 0.7,
        minWidth: 96,
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      gridEditColumn(t, onEdit),
    ],
    [label, onEdit, t],
  );
}
