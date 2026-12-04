import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { QcQueueItemView } from '../../api';

export function useQcQueueGridColumns(t: (k: string) => string): ColDef<QcQueueItemView>[] {
  return useMemo(
    () => [
      {
        field: 'lotNumber',
        headerName: t('qc.queue.lot'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lotNumber}
            </span>
          ),
      },
      {
        field: 'itemId',
        headerName: t('qc.queue.item'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        field: 'statusCode',
        headerName: t('qc.queue.status'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        field: 'qtyOnHand',
        headerName: t('qc.queue.qty'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.qtyOnHand),
      },
      {
        field: 'unitId',
        headerName: t('qc.queue.unit'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'expiryDate',
        headerName: t('qc.queue.expiry'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDate(p.data.expiryDate),
      },
      {
        field: 'sampleCount',
        headerName: t('qc.queue.sampleCount'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.sampleCount),
      },
      {
        field: 'testResultCount',
        headerName: t('qc.queue.testResultCount'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.testResultCount),
      },
      {
        field: 'failedResultCount',
        headerName: t('qc.queue.failedResultCount'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.failedResultCount),
      },
      {
        field: 'openOosCount',
        headerName: t('qc.queue.openOosCount'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.openOosCount),
      },
      {
        field: 'createdAtUtc',
        headerName: t('qc.queue.createdAt'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.createdAtUtc),
      },
    ],
    [t],
  );
}
