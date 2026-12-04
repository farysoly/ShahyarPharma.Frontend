import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { SampleView } from '../../api';

export function useSampleGridColumns(t: (k: string) => string): ColDef<SampleView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('qc.samples.number'),
        cellRenderer: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'qty',
        headerName: t('qc.samples.qty'),
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.qty),
      },
      {
        field: 'unitId',
        headerName: t('qc.samples.unit'),
        cellRenderer: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        colId: 'containers',
        headerName: t('qc.samples.containers'),
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? '' : p.data.containerNos.map((n) => formatInteger(n)).join(', '),
      },
      {
        field: 'sampledById',
        headerName: t('qc.samples.sampledBy'),
        cellRenderer: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.sampledById)}
            </span>
          ),
      },
      {
        field: 'sampledAtUtc',
        headerName: t('qc.samples.sampledAt'),
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.sampledAtUtc),
      },
    ],
    [t],
  );
}
