import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';
import type { TFunction } from 'i18next';

import type { PlannedBatchListItemView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';
import { PlannedBatchActions } from './PlannedBatchActions';

export function usePlannedBatchGridColumns(
  t: TFunction,
  onRecordChanged: () => void,
): ColDef<PlannedBatchListItemView>[] {
  return useMemo(
    () => [
      {
        colId: 'batchNumber',
        headerName: t('planning.batchNumber'),
        cellRenderer: (p: { data?: PlannedBatchListItemView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          const n = row.batchNumber;
          return (
            <span dir="ltr" className="font-mono">
              {n === null || n === '' ? qtyDisplay(null) : n}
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
          return `${row.productCode} - ${row.productName}`;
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
          return <StatusBadge isActive label={row.statusName ?? row.statusCode} />;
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
    [onRecordChanged, t],
  );
}
