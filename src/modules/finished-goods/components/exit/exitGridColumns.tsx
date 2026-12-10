import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { entityLabel } from '../../../../shared/labels';

import { StatusChip } from '../../../../shared/ui';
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
          p.data === undefined ? null : entityLabel(p.data.customerName),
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
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
    ],
    [t],
  );
}
