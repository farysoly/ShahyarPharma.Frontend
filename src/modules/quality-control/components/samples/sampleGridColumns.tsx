import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import type { SampleView } from '../../api';

export function useSampleGridColumns(t: (k: string) => string): ColDef<SampleView>[] {
  const { nameById } = useUnitName();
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
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatDecimal(p.data.qty)),
      },
      {
        field: 'unitId',
        headerName: t('qc.samples.unit'),
        cellRenderer: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        colId: 'containers',
        headerName: t('qc.samples.containers'),
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? '' : p.data.containerNos.map((n) => formatInteger(n)).join(', '),
      },
      {
        colId: 'sampledBy',
        headerName: t('qc.samples.sampledBy'),
        valueFormatter: (p: { data?: SampleView | undefined }) => emptyCell(p.data?.audit.createdBy?.name),
      },
      {
        field: 'sampledAtUtc',
        headerName: t('qc.samples.sampledAt'),
        valueFormatter: (p: { data?: SampleView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.sampledAtUtc),
      },
    ],
    [nameById, t],
  );
}
