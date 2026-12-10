import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import type { SpecTestView } from '../../api';

export function useSpecTestGridColumns(t: (k: string) => string): ColDef<SpecTestView>[] {
  const testLabel = useLookupLabels('tests');
  const { nameByCode } = useUnitName();
  return useMemo(
    () => [
      {
        colId: 'test',
        headerName: t('masterData.specTest.test'),
        valueGetter: (p: { data?: SpecTestView | undefined }) => {
          const code = p.data?.testCode;
          if (code === undefined || code === '') return '—';
          const label = testLabel(code);
          return label === code ? code : `${code} — ${label}`;
        },
      },
      {
        colId: 'minValue',
        headerName: t('masterData.specTest.min'),
        cellClass: numericCellClass,
        valueGetter: (p: { data?: SpecTestView | undefined }) =>
          emptyCell(
            p.data?.minValue === null || p.data?.minValue === undefined
              ? null
              : formatDecimal(p.data.minValue),
          ),
      },
      {
        colId: 'maxValue',
        headerName: t('masterData.specTest.max'),
        cellClass: numericCellClass,
        valueGetter: (p: { data?: SpecTestView | undefined }) =>
          emptyCell(
            p.data?.maxValue === null || p.data?.maxValue === undefined
              ? null
              : formatDecimal(p.data.maxValue),
          ),
      },
      {
        field: 'textLimit',
        headerName: t('masterData.specTest.textLimit'),
        valueFormatter: (p: { data?: SpecTestView | undefined }) => emptyCell(p.data?.textLimit),
      },
      {
        field: 'unitCode',
        headerName: t('masterData.specTest.unit'),
        valueFormatter: (p: { data?: SpecTestView | undefined }) =>
          emptyCell(nameByCode(p.data?.unitCode) || p.data?.unitCode),
      },
    ],
    [nameByCode, t, testLabel],
  );
}
