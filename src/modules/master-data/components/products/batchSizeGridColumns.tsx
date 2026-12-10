import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import type { AllowedBatchSizeView } from '../../api';

export function useBatchSizeGridColumns(t: (k: string) => string): ColDef<AllowedBatchSizeView>[] {
  const { nameByCode } = useUnitName();
  return useMemo(
    () => [
      {
        colId: 'quantity',
        headerName: t('masterData.batchSize.quantity'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: AllowedBatchSizeView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const qty = emptyCell(row.quantity === null ? null : formatDecimal(row.quantity));
          return (
            <span>
              {qty} {nameByCode(row.unitCode)}
            </span>
          );
        },
      },
      {
        colId: 'expectedYieldPct',
        headerName: t('masterData.batchSize.expectedYieldPct'),
        cellClass: numericCellClass,
        valueGetter: (p: { data?: AllowedBatchSizeView | undefined }) =>
          p.data?.expectedYieldPct === null || p.data?.expectedYieldPct === undefined
            ? emptyCell(null)
            : formatDecimal(p.data.expectedYieldPct),
      },
      {
        field: 'isDefault',
        headerName: t('masterData.batchSize.isDefault'),
        valueGetter: (p: { data?: AllowedBatchSizeView | undefined }) =>
          p.data?.isDefault === true ? t('app.yes') : t('app.no'),
      },
    ],
    [nameByCode, t],
  );
}
