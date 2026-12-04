import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { TestResultView } from '../../api';
import { PassFailBadge } from './PassFailBadge';

export function useResultGridColumns(t: (k: string) => string): ColDef<TestResultView>[] {
  return useMemo(
    () => [
      {
        field: 'testCode',
        headerName: t('qc.results.test'),
        cellRenderer: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.testCode ?? ''}
            </span>
          ),
      },
      {
        field: 'minValue',
        headerName: t('qc.results.min'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          p.data?.minValue === undefined || p.data.minValue === null ? '' : formatDecimal(p.data.minValue),
      },
      {
        field: 'maxValue',
        headerName: t('qc.results.max'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          p.data?.maxValue === undefined || p.data.maxValue === null ? '' : formatDecimal(p.data.maxValue),
      },
      { field: 'textLimit', headerName: t('qc.results.textLimit') },
      {
        field: 'value',
        headerName: t('qc.results.value'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          p.data?.value === undefined || p.data.value === null ? '' : formatDecimal(p.data.value),
      },
      { field: 'textResult', headerName: t('qc.results.textResult') },
      {
        field: 'isPass',
        headerName: t('qc.results.pass'),
        cellRenderer: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? null : <PassFailBadge isPass={p.data.isPass} />,
      },
      {
        field: 'analystId',
        headerName: t('qc.results.analyst'),
        cellRenderer: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.analystId)}
            </span>
          ),
      },
      {
        field: 'enteredAtUtc',
        headerName: t('qc.results.enteredAt'),
        valueFormatter: (p: { data?: TestResultView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.enteredAtUtc),
      },
    ],
    [t],
  );
}
