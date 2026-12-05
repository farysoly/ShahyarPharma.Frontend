import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import type { DeviationListItem } from '../../api';

export function useDeviationGridColumns(t: (k: string) => string): ColDef<DeviationListItem>[] {
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('qa.deviations.number'),
        cellRenderer: (p: { data?: DeviationListItem | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      { field: 'classCode', headerName: t('qa.deviations.class') },
      {
        colId: 'ref',
        headerName: t('qa.deviations.ref'),
        cellRenderer: (p: { data?: DeviationListItem | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.refType} #{formatInteger(p.data.refId)}
            </span>
          ),
      },
      {
        field: 'dueDate',
        headerName: t('qa.deviations.dueDate'),
        cellRenderer: (p: { data?: DeviationListItem | undefined }) =>
          p.data === undefined ? null : formatJalaliDate(p.data.dueDate),
      },
      {
        field: 'statusCode',
        headerName: t('qa.deviations.status'),
        cellRenderer: (p: { data?: DeviationListItem | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
              {p.data.isOverdue ? ` · ${t('qa.deviations.overdue')}` : ''}
            </span>
          ),
      },
    ],
    [t],
  );
}
