import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ProcessParameterDefinitionView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useParameterGridColumns(t: (k: string) => string): ColDef<ProcessParameterDefinitionView>[] {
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
          p.data?.unitId === null || p.data === undefined ? '' : formatInteger(p.data.unitId),
      },
      {
        field: 'minValue',
        headerName: t('production.parameters.min'),
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          formatDecimal(p.data?.minValue),
      },
      {
        field: 'maxValue',
        headerName: t('production.parameters.max'),
        valueFormatter: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          formatDecimal(p.data?.maxValue),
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
      {
        colId: 'placeholder',
        headerName: t('production.placeholder'),
        cellRenderer: (p: { data?: ProcessParameterDefinitionView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
