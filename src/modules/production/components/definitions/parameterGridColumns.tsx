import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import type { ProcessParameterDefinitionView } from '../../api';

export function useParameterGridColumns(t: (k: string) => string): ColDef<ProcessParameterDefinitionView>[] {
  const { nameById } = useUnitName();
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('production.parameters.code'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code}
            </span>
          ),
      },
      { field: 'name', headerName: t('production.parameters.name') },
      {
        field: 'unitId',
        headerName: t('production.parameters.unit'),
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          emptyCell(p.data?.unitId === null || p.data === undefined ? null : nameById(p.data.unitId)),
      },
      {
        field: 'minValue',
        headerName: t('production.parameters.min'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          emptyCell(formatDecimal(p.data?.minValue)),
      },
      {
        field: 'maxValue',
        headerName: t('production.parameters.max'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          emptyCell(formatDecimal(p.data?.maxValue)),
      },
      {
        field: 'isIpc',
        headerName: t('production.parameters.isIpc'),
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          p.data?.isIpc === true ? t('production.parameters.isIpc') : '',
      },
      {
        field: 'isCritical',
        headerName: t('production.parameters.isCritical'),
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          p.data?.isCritical === true ? t('production.parameters.isCritical') : '',
      },
    ],
    [nameById, t],
  );
}
