import type { ColDef } from '@shahyar/data-grid';
import { Badge } from '@shahyar/ui';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { EmptyValue } from '../../../../shared/detail';
import { emptyCell, numericCellClass } from '../../../../shared/list';
import { StatusChip } from '../../../../shared/ui';
import type { MrpRunSummaryView } from '../../api';

export function useMrpRunGridColumns(t: (k: string) => string): ColDef<MrpRunSummaryView>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('mrp.runs.number'),
        sortable: true,
        cellRenderer: (p: { data?: MrpRunSummaryView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'mpsVersionNumber',
        headerName: t('mrp.runs.mpsVersion'),
        sortable: true,
        cellRenderer: (p: { data?: MrpRunSummaryView | undefined }) => {
          if (p.data === undefined) return null;
          const number = p.data.mpsVersionNumber?.trim() ?? '';
          if (number === '') return <EmptyValue />;
          return (
            <span dir="ltr" className="font-mono">
              {number}
            </span>
          );
        },
      },
      {
        colId: 'runAtUtc',
        headerName: t('mrp.runs.runAt'),
        valueGetter: (p: { data?: MrpRunSummaryView | undefined }) => formatJalaliDateTime(p.data?.runAtUtc),
      },
      {
        field: 'horizonMonths',
        headerName: t('mrp.runs.horizon'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: MrpRunSummaryView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.horizonMonths),
      },
      {
        field: 'statusCode',
        headerName: t('mrp.runs.status'),
        cellRenderer: (p: { data?: MrpRunSummaryView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        colId: 'inventoryAvailable',
        headerName: t('mrp.runs.inventory'),
        cellRenderer: (p: { data?: MrpRunSummaryView | undefined }) =>
          p.data === undefined || p.data.inventoryAvailable ? null : (
            <Badge variant="warning">{t('mrp.runs.inventoryUnavailable')}</Badge>
          ),
      },
    ],
    [t],
  );
}
