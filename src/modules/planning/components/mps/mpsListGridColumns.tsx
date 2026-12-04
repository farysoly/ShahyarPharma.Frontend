import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';
import type { TFunction } from 'i18next';

import type { MpsVersionListItemView } from '../../api';
import { monthLabel } from '../../monthLabel';

export function useMpsListGridColumns(t: TFunction): ColDef<MpsVersionListItemView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('planning.mpsNumber'),
        cellRenderer: (p: { data?: MpsVersionListItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'periodFrom',
        headerName: t('planning.periodFrom'),
        valueGetter: (p: { data?: MpsVersionListItemView | undefined }) =>
          p.data === undefined ? '' : monthLabel(t, p.data.periodFromYear, p.data.periodFromMonth),
      },
      {
        field: 'horizonMonths',
        headerName: t('planning.horizon'),
        valueFormatter: (p: { data?: MpsVersionListItemView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.horizonMonths),
      },
      {
        colId: 'status',
        headerName: t('planning.status'),
        cellRenderer: (p: { data?: MpsVersionListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          return <StatusBadge isActive={!row.isReadOnly} label={row.statusName ?? row.statusCode} />;
        },
      },
      {
        colId: 'readOnly',
        headerName: t('planning.readOnly'),
        valueGetter: (p: { data?: MpsVersionListItemView | undefined }) =>
          p.data === undefined ? '' : p.data.isReadOnly ? t('planning.readOnly') : '',
      },
    ],
    [t],
  );
}
