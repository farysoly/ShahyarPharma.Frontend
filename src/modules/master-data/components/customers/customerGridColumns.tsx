import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import { emptyCell, gridEditColumn } from '../../../../shared/list';
import type { CustomerView } from '../../api';

export function useCustomerGridColumns(
  t: (k: string) => string,
  onEdit: (row: CustomerView) => void,
): ColDef<CustomerView>[] {
  return useMemo(
    () => [
      {
        field: 'code',
        headerName: t('masterData.code'),
        flex: 0.8,
        minWidth: 96,
        cellRenderer: (p: { data?: CustomerView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {emptyCell(p.data.code)}
            </span>
          ),
      },
      { field: 'name', headerName: t('masterData.name'), flex: 1.8, minWidth: 160 },
      {
        colId: 'active',
        headerName: t('masterData.status'),
        flex: 0.7,
        minWidth: 96,
        cellRenderer: (p: { data?: CustomerView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      gridEditColumn(t, onEdit),
    ],
    [onEdit, t],
  );
}
