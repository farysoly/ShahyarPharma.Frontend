import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import { StatusChip } from '../../../../shared/ui';
import type { PurchaseRequisitionSummaryView } from '../../api';

export function useRequisitionGridColumns(
  t: (k: string) => string,
): ColDef<PurchaseRequisitionSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('purchasing.requisitions.number'),
        sortable: true,
        cellRenderer: (p: { data?: PurchaseRequisitionSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'source',
        headerName: t('purchasing.requisitions.source'),
        valueGetter: (p: { data?: PurchaseRequisitionSummaryView | undefined }) => {
          if (p.data === undefined) return '';
          return p.data.mrpRunId === null
            ? t('purchasing.requisitions.sourceManual')
            : t('purchasing.requisitions.sourceMrp');
        },
      },
      {
        field: 'lineCount',
        headerName: t('purchasing.requisitions.lineCount'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: PurchaseRequisitionSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.lineCount),
      },
      {
        field: 'statusCode',
        headerName: t('purchasing.requisitions.status'),
        cellRenderer: (p: { data?: PurchaseRequisitionSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        colId: 'modifiedAtUtc',
        headerName: t('purchasing.requisitions.modifiedAt'),
        valueGetter: (p: { data?: PurchaseRequisitionSummaryView | undefined }) =>
          formatJalaliDateTime(p.data?.audit.modifiedAtUtc),
      },
    ],
    [t],
  );
}
