import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatJalaliDateTime } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import { formatTestLabel } from '../../../../shared/labels';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import type { TestResultView } from '../../api';
import { PassFailBadge } from './PassFailBadge';

export function useResultGridColumns(t: (k: string) => string): ColDef<TestResultView>[] {
  const testLabel = useLookupLabels('tests');
  return useMemo(
    () => [
      {
        field: 'testCode',
        headerName: t('qc.results.test'),
        valueGetter: (p: { data?: TestResultView | undefined }) =>
          formatTestLabel(p.data?.testCode, testLabel),
      },
      {
        field: 'minValue',
        headerName: t('qc.results.min'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          emptyCell(
            p.data?.minValue === undefined || p.data.minValue === null
              ? null
              : formatDecimal(p.data.minValue),
          ),
      },
      {
        field: 'maxValue',
        headerName: t('qc.results.max'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          emptyCell(
            p.data?.maxValue === undefined || p.data.maxValue === null
              ? null
              : formatDecimal(p.data.maxValue),
          ),
      },
      {
        field: 'textLimit',
        headerName: t('qc.results.textLimit'),
        valueFormatter: (p: { data?: TestResultView | undefined }) => emptyCell(p.data?.textLimit),
      },
      {
        field: 'value',
        headerName: t('qc.results.value'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          emptyCell(
            p.data?.value === undefined || p.data.value === null ? null : formatDecimal(p.data.value),
          ),
      },
      {
        field: 'textResult',
        headerName: t('qc.results.textResult'),
        valueFormatter: (p: { data?: TestResultView | undefined }) => emptyCell(p.data?.textResult),
      },
      {
        field: 'isPass',
        headerName: t('qc.results.pass'),
        cellRenderer: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? null : <PassFailBadge isPass={p.data.isPass} />,
      },
      {
        field: 'analystId',
        headerName: t('qc.results.analyst'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          emptyCell(p.data?.audit.createdBy?.name),
      },
      {
        field: 'enteredAtUtc',
        headerName: t('qc.results.enteredAt'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.enteredAtUtc),
      },
    ],
    [t, testLabel],
  );
}
