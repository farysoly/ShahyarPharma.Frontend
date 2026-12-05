import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { IpqcDecisionView } from '../../api';

export function useDecisionGridColumns(t: (k: string) => string): ColDef<IpqcDecisionView>[] {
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
      { field: 'controlPoint', headerName: t('ipqc.decision.point') },
      {
        colId: 'ref',
        headerName: t('ipqc.queue.ref'),
        cellRenderer: (p: { data?: IpqcDecisionView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.refType} #{formatInteger(p.data.refId)}
            </span>
          ),
      },
      { field: 'outcomeCode', headerName: t('ipqc.decision.outcome') },
      { field: 'statusCode', headerName: t('ipqc.decision.status') },
    ],
    [t],
  );
}
