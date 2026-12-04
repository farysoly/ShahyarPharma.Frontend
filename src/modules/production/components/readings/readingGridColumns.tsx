import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ParameterReadingView } from '../../api';

export function useReadingGridColumns(t: (k: string) => string): ColDef<ParameterReadingView>[] {
  return useMemo(
    () => [
      {
        field: 'processRecordId',
        headerName: t('production.records.step'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.processRecordId),
      },
      { field: 'parameterName', headerName: t('production.readings.parameter') },
      {
        field: 'value',
        headerName: t('production.readings.value'),
        cellClass: (p: { data?: ParameterReadingView | undefined }) =>
          p.data?.isWithinLimits === false ? 'bg-red-50 font-mono' : 'font-mono',
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) => formatDecimal(p.data?.value),
      },
      {
        field: 'limitMinSnapshot',
        headerName: t('production.parameters.min'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          formatDecimal(p.data?.limitMinSnapshot),
      },
      {
        field: 'limitMaxSnapshot',
        headerName: t('production.parameters.max'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          formatDecimal(p.data?.limitMaxSnapshot),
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
