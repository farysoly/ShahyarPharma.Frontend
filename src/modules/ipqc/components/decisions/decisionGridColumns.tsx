import type { ColDef } from '@shahyar/data-grid';
import { useMemo } from 'react';

import { formatRefKind, useCodeLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
import type { IpqcDecisionView } from '../../api';
import { controlPointCaption } from '../../controlPointCaption';

export function useDecisionGridColumns(t: (k: string) => string): ColDef<IpqcDecisionView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        field: 'number',
        headerName: t('ipqc.queue.number'),
        cellRenderer: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        field: 'controlPoint',
        headerName: t('ipqc.decision.point'),
        valueFormatter: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined ? '' : controlPointCaption(t, p.data.controlPoint),
      },
      {
        colId: 'ref',
        headerName: t('ipqc.queue.ref'),
        cellRenderer: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined
            ? null
            : formatRefKind(label('refKind', p.data.refType), p.data.refId, p.data.refNumber),
      },
      {
        field: 'outcomeCode',
        headerName: t('ipqc.decision.outcome'),
        valueFormatter: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined || p.data.outcomeCode == null || p.data.outcomeCode === ''
            ? ''
            : label('lookup', p.data.outcomeCode),
      },
      {
        field: 'statusCode',
        headerName: t('ipqc.decision.status'),
        cellRenderer: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
    ],
    [label, t],
  );
}
