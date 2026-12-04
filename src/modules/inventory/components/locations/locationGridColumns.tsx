import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import type { LocationView } from '../../api';

export function useLocationGridColumns(t: (k: string) => string): ColDef<LocationView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('inventory.locations.code'),
        sortable: true,
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code}
            </span>
          ),
      },
      { field: 'name', headerName: t('inventory.locations.name'), sortable: true },
      {
        field: 'zoneCode',
        headerName: t('inventory.locations.zone'),
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.zoneCode}
            </span>
          ),
      },
      {
        field: 'storageConditionCode',
        headerName: t('inventory.locations.storageCondition'),
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.storageConditionCode ?? ''}
            </span>
          ),
      },
      {
        field: 'isActive',
        headerName: t('inventory.locations.active'),
        cellRenderer: (p: { data?: LocationView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
}
