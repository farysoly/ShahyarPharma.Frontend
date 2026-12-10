import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { formatRefKind, useCodeLabel } from '../../../../shared/labels';

import { StatusChip } from '../../../../shared/ui';
import type { DeviationListItem } from '../../api';

export function useDeviationGridColumns(t: (k: string) => string): ColDef<DeviationListItem>[] {
  const { label } = useCodeLabel();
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
      {
        colId: 'class',
        headerName: t('qa.deviations.class'),
        valueGetter: (p: { data?: DeviationListItem | undefined }) => {
          const code = p.data?.classCode.trim() ?? '';
          if (code === '') return '—';
          return label('lookup', code);
        },
      },
      {
        colId: 'ref',
        headerName: t('qa.deviations.ref'),
        cellRenderer: (p: { data?: DeviationListItem | undefined }) =>
          p.data === undefined
            ? null
            : formatRefKind(label('refKind', p.data.refType), p.data.refId, p.data.refNumber),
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
            <span className="flex flex-wrap items-center gap-1">
              <StatusChip code={p.data.statusCode} />
              {p.data.isOverdue ? <span>{t('qa.deviations.overdue')}</span> : null}
            </span>
          ),
      },
    ],
    [label, t],
  );
}
