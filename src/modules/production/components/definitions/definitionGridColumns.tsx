import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ProcessStepDefinitionView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useDefinitionGridColumns(t: (k: string) => string): ColDef<ProcessStepDefinitionView>[] {
  return useMemo(
    () => [
      {
        field: 'stepNo',
        headerName: t('production.definitions.stepNo'),
        sortable: true,
        valueFormatter: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.stepNo),
      },
      { field: 'name', headerName: t('production.definitions.name'), sortable: true },
      {
        field: 'lineCode',
        headerName: t('production.definitions.line'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lineCode ?? ''}
            </span>
          ),
      },
      {
        field: 'isActive',
        headerName: t('production.definitions.active'),
        cellRenderer: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        colId: 'placeholder',
        headerName: t('production.placeholder'),
        cellRenderer: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
