import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';

import type { IpqcQueueItemView } from '../../api';

export function useQueueGridColumns(t: (k: string) => string): ColDef<IpqcQueueItemView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('ipqc.queue.number'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: IpqcQueueItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number ?? ''}
            </span>
          ),
      },
      {
        colId: 'ref',
        headerName: t('ipqc.queue.ref'),
        valueGetter: (p: { data?: IpqcQueueItemView | undefined }) => p.data?.refNumber ?? '',
      },
      { field: 'finding', headerName: t('ipqc.queue.finding') },
      {
        field: 'statusCode',
        headerName: t('ipqc.queue.status'),
        cellRenderer: (p: { data?: IpqcQueueItemView | undefined }) =>
          p.data?.statusCode === null || p.data === undefined ? null : (
            <StatusBadge isActive label={p.data.statusCode} />
          ),
      },
      {
        field: 'isCandidate',
        headerName: t('ipqc.queue.candidate'),
        cellRenderer: (p: { data?: IpqcQueueItemView | undefined }) =>
          p.data?.isCandidate === true && p.data.decisionId === null ? (
            <Badge variant="warning">{t('ipqc.queue.candidate')}</Badge>
          ) : null,
      },
    ],
    [t],
  );
}
