import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';

import type { IpqcOutcomeEffectView } from '../../api';

export function useEffectGridColumns(t: (k: string) => string): ColDef<IpqcOutcomeEffectView>[] {
  return useMemo(
    () => [
      {
        field: 'controlPoint',
        headerName: t('ipqc.effects.point'),
        cellClass: 'font-mono',
      },
      {
        field: 'outcomeCode',
        headerName: t('ipqc.effects.outcome'),
        cellClass: 'font-mono',
      },
      {
        field: 'targetStatusSetCode',
        headerName: t('ipqc.effects.targetSet'),
        cellClass: 'font-mono',
      },
      {
        field: 'targetStatusCode',
        headerName: t('ipqc.effects.targetStatus'),
        cellClass: 'font-mono',
      },
      {
        field: 'createsDeviation',
        headerName: t('ipqc.effects.createsDeviation'),
        valueFormatter: (p: { data?: IpqcOutcomeEffectView | undefined }) =>
          p.data?.createsDeviation === true ? t('ipqc.effects.createsDeviation') : '',
      },
      {
        field: 'isActive',
        headerName: t('ipqc.effects.active'),
        cellRenderer: (p: { data?: IpqcOutcomeEffectView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        field: 'isPlaceholder',
        headerName: t('ipqc.effects.placeholder'),
        cellRenderer: (p: { data?: IpqcOutcomeEffectView | undefined }) =>
          p.data?.isPlaceholder === true ? (
            <Badge variant="warning">{t('ipqc.effects.placeholder')}</Badge>
          ) : null,
      },
    ],
    [t],
  );
}
