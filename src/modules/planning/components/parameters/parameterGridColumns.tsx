import type { ColDef } from '@shahyar/data-grid';
import { Button } from '@shahyar/ui';
import { useMemo } from 'react';

import type { PlanningParameterItemView } from '../../api';
import { qtyDisplay } from '../../qtyDisplay';

export function useParameterGridColumns(
  t: (k: string) => string,
  onEdit: (row: PlanningParameterItemView) => void,
  canEdit: boolean,
): ColDef<PlanningParameterItemView>[] {
  return useMemo(
    () => [
      {
        field: 'parameterCode',
        headerName: t('planning.parameter'),
        cellRenderer: (p: { data?: PlanningParameterItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.parameterCode}
            </span>
          ),
      },
      {
        colId: 'scope',
        headerName: t('planning.scope'),
        valueGetter: (p: { data?: PlanningParameterItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          if (row.productId === null) return t('planning.scopeGlobal');
          if (row.productCode === null || row.productCode === '') return row.productName ?? '';
          return `${row.productCode} - ${row.productName ?? ''}`;
        },
      },
      {
        colId: 'value',
        headerName: t('planning.value'),
        cellRenderer: (p: { data?: PlanningParameterItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {qtyDisplay(p.data.value)}
            </span>
          ),
      },
      {
        colId: 'actions',
        headerName: t('planning.actions'),
        cellRenderer: (p: { data?: PlanningParameterItemView | undefined }) => {
          const row = p.data;
          if (row === undefined || !canEdit) return null;
          return (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(row);
              }}
            >
              {t('app.edit')}
            </Button>
          );
        },
      },
    ],
    [canEdit, onEdit, t],
  );
}
