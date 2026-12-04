import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import type { SupplierView } from '../../api';
import { PlaceholderBadge } from '../PlaceholderBadge';

export function useSupplierGridColumns(t: (k: string) => string): ColDef<SupplierView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.code ?? ''}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name') },
      { field: 'contactName', headerName: t('masterData.supplier.contactName') },
      {
        field: 'phone',
        headerName: t('masterData.supplier.phone'),
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.phone ?? ''}
            </span>
          ),
      },
      {
        field: 'email',
        headerName: t('masterData.supplier.email'),
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.email ?? ''}
            </span>
          ),
      },
      {
        colId: 'active',
        headerName: t('masterData.status'),
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t],
  );
}
