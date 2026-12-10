import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import { useCodeLabel } from '../../../../shared/labels';
import { emptyCell } from '../../../../shared/list';
import type { ProductSummaryView } from '../../api';

export function useProductGridColumns(t: (k: string) => string): ColDef<ProductSummaryView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        sortable: true,
        flex: 0.8,
        minWidth: 96,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.code)}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), sortable: true, flex: 1.6, minWidth: 140 },
      {
        colId: 'packagingType',
        headerName: t('masterData.product.packagingType'),
        valueGetter: (p: { data?: ProductSummaryView | undefined }) => {
          const code = p.data?.packagingTypeCode?.trim() ?? '';
          if (code === '') return emptyCell(null);
          return label('packaging', code);
        },
      },
      {
        colId: 'category',
        headerName: t('masterData.product.category'),
        valueGetter: (p: { data?: ProductSummaryView | undefined }) => {
          const code = p.data?.categoryCode?.trim() ?? '';
          if (code === '') return emptyCell(null);
          return label('productCategory', code);
        },
      },
      {
        field: 'isActive',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [label, t],
  );
}
