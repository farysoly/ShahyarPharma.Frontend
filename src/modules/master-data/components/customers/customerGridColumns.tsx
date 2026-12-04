import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import type { CustomerView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useCustomerGridColumns(t: (k: string) => string): ColDef<CustomerView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        cellRenderer: (p: { data?: CustomerView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code ?? ''}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name') },
      {
        colId: 'active',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: CustomerView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: CustomerView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
