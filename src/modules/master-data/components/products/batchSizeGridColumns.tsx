import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';

import type { AllowedBatchSizeView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useBatchSizeGridColumns(t: (k: string) => string): ColDef<AllowedBatchSizeView>[] {
  return useMemo(
    () => [
      {
        colId: 'quantity',
        headerName: t('masterData.batchSize.quantity'),
        cellRenderer: (p: { data?: AllowedBatchSizeView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const qty = row.quantity === null ? '—' : formatDecimal(row.quantity);
          return (
            <span>
              {qty}{' '}
              <span dir="ltr" className="font-mono">
                {row.unitCode ?? ''}
              </span>
            </span>
          );
        },
      },
      {
        colId: 'expectedYieldPct',
        headerName: t('masterData.batchSize.expectedYieldPct'),
        valueGetter: (p: { data?: AllowedBatchSizeView | undefined }) =>
          p.data?.expectedYieldPct === null || p.data?.expectedYieldPct === undefined
            ? '—'
            : formatDecimal(p.data.expectedYieldPct),
      },
      {
        field: 'isDefault',
        headerName: t('masterData.batchSize.isDefault'),
        valueGetter: (p: { data?: AllowedBatchSizeView | undefined }) =>
          p.data?.isDefault === true ? t('app.yes') : t('app.no'),
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: AllowedBatchSizeView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
