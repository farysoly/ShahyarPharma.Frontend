import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { toPersianDigits } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, gridEditColumn } from '../../../../shared/list';
import type { SupplierView } from '../../api';

export function useSupplierGridColumns(
  t: (k: string) => string,
  onEdit: (row: SupplierView) => void,
): ColDef<SupplierView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        flex: 0.8,
        minWidth: 96,
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.code)}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), flex: 1.4, minWidth: 140 },
      {
        field: 'contactName',
        headerName: t('masterData.supplier.contactName'),
        flex: 1,
        minWidth: 110,
        valueFormatter: (p: { data?: SupplierView | undefined }) => emptyCell(p.data?.contactName),
      },
      {
        field: 'phone',
        headerName: t('masterData.supplier.phone'),
        flex: 0.9,
        minWidth: 110,
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.phone === null || p.data.phone === '' ? emptyCell(null) : toPersianDigits(p.data.phone)}
            </span>
          ),
      },
      {
        field: 'email',
        headerName: t('masterData.supplier.email'),
        flex: 1.1,
        minWidth: 140,
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.email)}
            </span>
          ),
      },
      {
        colId: 'active',
        headerName: t('masterData.status'),
        flex: 0.7,
        minWidth: 96,
        cellRenderer: (p: { data?: SupplierView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      gridEditColumn(t, onEdit),
    ],
    [onEdit, t],
  );
}
