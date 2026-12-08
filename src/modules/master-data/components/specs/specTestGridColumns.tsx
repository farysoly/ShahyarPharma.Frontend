import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import type { SpecTestView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useSpecTestGridColumns(t: (k: string) => string): ColDef<SpecTestView>[] {
  const testLabel = useLookupLabels('tests');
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
        valueGetter: (p: { data?: SpecTestView | undefined }) =>
          p.data?.minValue === null || p.data?.minValue === undefined ? '—' : formatDecimal(p.data.minValue),
      },
      {
        colId: 'maxValue',
        headerName: t('masterData.specTest.max'),
        valueGetter: (p: { data?: SpecTestView | undefined }) =>
          p.data?.maxValue === null || p.data?.maxValue === undefined ? '—' : formatDecimal(p.data.maxValue),
      },
      { field: 'textLimit', headerName: t('masterData.specTest.textLimit') },
      {
        field: 'unitCode',
        headerName: t('masterData.specTest.unit'),
        cellClass: 'font-mono',
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: SpecTestView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t, testLabel],
  );
}
