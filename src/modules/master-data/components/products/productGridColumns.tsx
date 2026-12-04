import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import type { ProductSummaryView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useProductGridColumns(t: (k: string) => string): ColDef<ProductSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        sortable: true,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code ?? ''}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), sortable: true },
      {
        field: 'packagingTypeCode',
        headerName: t('masterData.product.packagingType'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.packagingTypeCode ?? ''}
            </span>
          ),
      },
      {
        field: 'categoryCode',
        headerName: t('masterData.product.category'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.categoryCode ?? ''}
            </span>
          ),
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
      {
        field: 'isActive',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: ProductSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
}
