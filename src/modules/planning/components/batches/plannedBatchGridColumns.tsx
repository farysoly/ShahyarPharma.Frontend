import type { ColDef } from '@shahyar/data-grid';
import { useMemo } from 'react';
import type { TFunction } from 'i18next';

import { useEntityStatusSet } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { PlannedBatchListItemView } from '../../api';
import { batchNumberText, isInitialStatus } from '../../batchNumberText';
import { monthLabel } from '../../monthLabel';
import { PLANNED_BATCH_ENTITY } from '../../permissions';
import { PlannedBatchActions } from './PlannedBatchActions';

export function usePlannedBatchGridColumns(
  t: TFunction,
  onRecordChanged: () => void,
): ColDef<PlannedBatchListItemView>[] {
  const { statuses } = useEntityStatusSet(PLANNED_BATCH_ENTITY);
  return useMemo(
    () => [
      {
        colId: 'batchNumber',
        headerName: t('planning.batchNumber'),
        cellRenderer: (p: { data?: PlannedBatchListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const number = row.batchNumber?.trim() ?? '';
          const text = batchNumberText(t, row.batchNumber, isInitialStatus(statuses, row.statusCode));
          if (number === '') return text;
          return (
            <span dir="ltr" className="font-mono">
              {text}
            </span>
          );
        },
      },
      {
        colId: 'product',
        headerName: t('planning.product'),
        valueGetter: (p: { data?: PlannedBatchListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.productName;
        },
      },
      {
        colId: 'plannedMonth',
        headerName: t('planning.plannedMonth'),
        valueGetter: (p: { data?: PlannedBatchListItemView | undefined }) =>
          p.data === undefined ? '' : monthLabel(t, p.data.plannedYear, p.data.plannedMonth),
      },
      {
        field: 'mpsNumber',
        headerName: t('planning.mpsNumber'),
        cellRenderer: (p: { data?: PlannedBatchListItemView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.mpsNumber}
            </span>
          ),
      },
      {
        colId: 'status',
        headerName: t('planning.status'),
        cellRenderer: (p: { data?: PlannedBatchListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          return <StatusChip code={row.statusCode} />;
        },
      },
      {
        colId: 'actions',
        headerName: t('planning.actions'),
        cellRenderer: (p: { data?: PlannedBatchListItemView | undefined }) =>
          p.data === undefined ? null : (
            <PlannedBatchActions row={p.data} onRecordChanged={onRecordChanged} />
          ),
      },
    ],
    [onRecordChanged, statuses, t],
  );
}
