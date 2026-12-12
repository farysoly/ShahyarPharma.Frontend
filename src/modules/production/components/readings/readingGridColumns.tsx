import type { ColDef } from '@shahyar/data-grid';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit } from '../../../../shared/qty';
import type { ParameterReadingView } from '../../api';

export function useReadingGridColumns(t: (k: string) => string): ColDef<ParameterReadingView>[] {
  const { nameById } = useUnitName();
  return useMemo(
    () => [
      {
        field: 'processRecordId',
        headerName: t('production.records.step'),
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) =>
          p.data === undefined ? '' : (p.data.stepName ?? ''),
      },
      {
        colId: 'parameter',
        headerName: t('production.readings.parameter'),
        cellRenderer: (p: { data?: ParameterReadingView | undefined }) => {
          if (p.data === undefined) return null;
          return parameterCaption(p.data.parameterName, p.data.parameterCode);
        },
      },
      {
        field: 'value',
        headerName: t('production.readings.value'),
        cellClass: (p: { data?: ParameterReadingView | undefined }) =>
          p.data?.isWithinLimits === false ? `${numericCellClass} bg-red-50` : numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) => {
          if (p.data === undefined) return '';
          return formatQtyWithUnit(p.data.value, readingUnit(p.data, nameById));
        },
      },
      {
        field: 'limitMinSnapshot',
        headerName: t('production.parameters.min'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) => {
          if (p.data === undefined || p.data.limitMinSnapshot === null) return emptyCell(null);
          return formatQtyWithUnit(p.data.limitMinSnapshot, readingUnit(p.data, nameById));
        },
      },
      {
        field: 'limitMaxSnapshot',
        headerName: t('production.parameters.max'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ParameterReadingView | undefined }) => {
          if (p.data === undefined || p.data.limitMaxSnapshot === null) return emptyCell(null);
          return formatQtyWithUnit(p.data.limitMaxSnapshot, readingUnit(p.data, nameById));
        },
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
    [nameById, t],
  );
}

function readingUnit(row: ParameterReadingView, nameById: (id: number) => string): string {
  const named = row.unitNameFa?.trim() ?? '';
  if (named !== '') return named;
  if (row.unitId === null) return '';
  return nameById(row.unitId);
}

function parameterCaption(name: string, code: string) {
  const title = name.trim() === '' ? code : name;
  const secondary = name.trim() === '' || code.trim() === '' || code === name ? null : code;
  return (
    <span className="grid gap-0.5">
      <span>{title}</span>
      {secondary === null ? null : (
        <span dir="ltr" className="text-xs font-mono text-muted-foreground">
          {secondary}
        </span>
      )}
    </span>
  );
}
