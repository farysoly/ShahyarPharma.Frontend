import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ExitRequestListItem } from '../../api';

export function useExitRequestGridColumns(t: (k: string) => string): ColDef<ExitRequestListItem>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('fg.exitRequests.number'),
        cellRenderer: (p: { data?: ExitRequestListItem | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'customer',
        headerName: t('fg.exitRequests.customer'),
        cellRenderer: (p: { data?: ExitRequestListItem | undefined }) =>
          p.data === undefined ? null : (
            <span>
              {p.data.customerName ?? ''}{' '}
              <span dir="ltr" className="font-mono">
                #{formatInteger(p.data.customerId)}
              </span>
            </span>
          ),
      },
      {
        field: 'requestedDate',
        headerName: t('fg.exitRequests.requestedDate'),
        valueFormatter: (p: { data?: ExitRequestListItem | undefined }) =>
          formatJalaliDate(p.data?.requestedDate),
      },
      {
        field: 'statusCode',
        headerName: t('fg.exitRequests.status'),
        cellRenderer: (p: { data?: ExitRequestListItem | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive label={p.data.statusCode} />,
      },
    ],
    [t],
  );
}
