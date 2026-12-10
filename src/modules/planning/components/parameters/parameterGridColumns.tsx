import type { ColDef } from '@shahyar/data-grid';
import { Button } from '@shahyar/ui';
import { useMemo } from 'react';

import { entityLabel, useCodeLabel } from '../../../../shared/labels';
import { numericCellClass } from '../../../../shared/list';
import type { PlanningParameterItemView } from '../../api';
import { qtyDisplay } from '../../qtyDisplay';

export function useParameterGridColumns(
  t: (k: string) => string,
  onEdit: (row: PlanningParameterItemView) => void,
  canEdit: boolean,
): ColDef<PlanningParameterItemView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        colId: 'parameter',
        headerName: t('planning.parameter'),
        valueGetter: (p: { data?: PlanningParameterItemView | undefined }) => {
          const code = p.data?.parameterCode;
          if (p.data === undefined || code === undefined || code === '') return '';
          return label('planningParam', code);
        },
      },
      {
        colId: 'scope',
        headerName: t('planning.scope'),
        valueGetter: (p: { data?: PlanningParameterItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          if (row.productId === null) return t('planning.scopeGlobal');
          return entityLabel(row.productName, row.productCode);
        },
      },
      {
        colId: 'value',
        headerName: t('planning.value'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: PlanningParameterItemView | undefined }) =>
          p.data === undefined ? null : <span className="num">{qtyDisplay(p.data.value)}</span>,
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
    [canEdit, label, onEdit, t],
  );
}
