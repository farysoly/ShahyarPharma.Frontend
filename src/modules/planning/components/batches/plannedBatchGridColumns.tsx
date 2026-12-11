import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal } from '@shahyar/lib';
import { useMemo } from 'react';
import type { TFunction } from 'i18next';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { useEntityStatusSet, useUnitName } from '../../../../shared/pickers';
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
  const { nameById } = useUnitName();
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
        colId: 'batchSize',
        headerName: t('planning.batchSize'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: PlannedBatchListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return emptyCell(null);
          const qty = row.batchSizeQuantity;
          if (qty === null || qty === undefined || qty === '') return emptyCell(null);
          const unitId = row.batchSizeUnitId;
          const unit = unitId === null || unitId === undefined ? '' : nameById(unitId);
          const amount = formatDecimal(qty);
          return unit === '' ? amount : `${amount} ${unit}`;
        },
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
    [nameById, onRecordChanged, statuses, t],
  );
}
