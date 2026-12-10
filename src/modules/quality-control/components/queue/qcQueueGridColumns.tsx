import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { QcQueueItemView } from '../../api';

export function useQcQueueGridColumns(
  t: (k: string) => string,
  rows: readonly QcQueueItemView[] | undefined,
): ColDef<QcQueueItemView>[] {
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: (rows ?? []).map((row) => row.itemId) });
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
          p.data === undefined ? null : itemLabel(p.data.itemId),
      },
      {
        field: 'statusCode',
        headerName: t('qc.queue.status'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'qtyOnHand',
        headerName: t('qc.queue.qty'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatDecimal(p.data.qtyOnHand)),
      },
      {
        field: 'unitId',
        headerName: t('qc.queue.unit'),
        cellRenderer: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        field: 'expiryDate',
        headerName: t('qc.queue.expiry'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          emptyCell(p.data === undefined ? null : formatJalaliDate(p.data.expiryDate)),
      },
      {
        field: 'sampleCount',
        headerName: t('qc.queue.sampleCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.sampleCount),
      },
      {
        field: 'testResultCount',
        headerName: t('qc.queue.testResultCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.testResultCount),
      },
      {
        field: 'failedResultCount',
        headerName: t('qc.queue.failedResultCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.failedResultCount),
      },
      {
        field: 'openOosCount',
        headerName: t('qc.queue.openOosCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.openOosCount),
      },
      {
        field: 'createdAtUtc',
        headerName: t('qc.queue.createdAt'),
        valueFormatter: (p: { data?: QcQueueItemView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.createdAtUtc),
      },
    ],
    [itemLabel, nameById, t],
  );
}
