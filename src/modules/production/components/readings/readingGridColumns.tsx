import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import type { ParameterReadingView } from '../../api';

export function useReadingGridColumns(t: (k: string) => string): ColDef<ParameterReadingView>[] {
  return useMemo(
    () => [
      {
        field: 'processRecordId',
        headerName: t('production.records.step'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          p.data === undefined ? '' : (p.data.stepName ?? ''),
      },
      { field: 'parameterName', headerName: t('production.readings.parameter') },
      {
        field: 'value',
        headerName: t('production.readings.value'),
        cellClass: (p: { data?: ParameterReadingView | undefined }) =>
          p.data?.isWithinLimits === false ? `${numericCellClass} bg-red-50` : numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          emptyCell(formatDecimal(p.data?.value)),
      },
      {
        field: 'limitMinSnapshot',
        headerName: t('production.parameters.min'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          emptyCell(formatDecimal(p.data?.limitMinSnapshot)),
      },
      {
        field: 'limitMaxSnapshot',
        headerName: t('production.parameters.max'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          emptyCell(formatDecimal(p.data?.limitMaxSnapshot)),
      },
      {
        field: 'isWithinLimits',
        headerName: t('production.readings.withinLimits'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) => {
          if (p.data === undefined) return '';
          if (p.data.isWithinLimits === null) return t('production.readings.noLimits');
          return p.data.isWithinLimits
            ? t('production.readings.withinLimits')
            : t('production.readings.outOfLimits');
        },
      },
    ],
    [t],
  );
}
