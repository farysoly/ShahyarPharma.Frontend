import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { StatusChip } from '../../../../shared/ui';
import type { DeliveryNoteListItem } from '../../api';

export function useDeliveryNoteGridColumns(t: (k: string) => string): ColDef<DeliveryNoteListItem>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('fg.exitRequests.number'),
        cellRenderer: (p: { data?: DeliveryNoteListItem | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      { field: 'customerName', headerName: t('fg.exitRequests.customer') },
      {
        field: 'statusCode',
        headerName: t('fg.exitRequests.status'),
        cellRenderer: (p: { data?: DeliveryNoteListItem | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'dispatchedDate',
        headerName: t('fg.delivery.dispatchedDate'),
        cellRenderer: (p: { data?: DeliveryNoteListItem | undefined }) =>
          p.data === undefined ? null : formatJalaliDate(p.data.dispatchedDate),
      },
    ],
    [t],
  );
}
