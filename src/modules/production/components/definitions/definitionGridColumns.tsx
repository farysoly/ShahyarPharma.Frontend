import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import type { ProcessStepDefinitionView } from '../../api';

export function useDefinitionGridColumns(t: (k: string) => string): ColDef<ProcessStepDefinitionView>[] {
  return useMemo(
    () => [
      {
        field: 'stepNo',
        headerName: t('production.definitions.stepNo'),
        sortable: true,
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.stepNo),
      },
      { field: 'name', headerName: t('production.definitions.name'), sortable: true },
      {
        field: 'lineCode',
        headerName: t('production.definitions.line'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.lineCode)}
            </span>
          ),
      },
      {
        field: 'isActive',
        headerName: t('production.definitions.active'),
        cellRenderer: (p: { data?: ProcessStepDefinitionView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
}
