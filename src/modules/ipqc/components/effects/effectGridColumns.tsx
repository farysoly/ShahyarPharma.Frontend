import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { useMemo } from 'react';

import { useCodeLabel } from '../../../../shared/labels';
import type { IpqcOutcomeEffectView } from '../../api';
import { controlPointCaption } from '../../controlPointCaption';

export function useEffectGridColumns(t: (k: string) => string): ColDef<IpqcOutcomeEffectView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      {
        field: 'controlPoint',
        headerName: t('ipqc.effects.point'),
        valueFormatter: (p: { data?: IpqcOutcomeEffectView | undefined }) =>
          p.data === undefined ? '' : controlPointCaption(t, p.data.controlPoint),
      },
      {
        field: 'outcomeCode',
        headerName: t('ipqc.effects.outcome'),
        valueFormatter: (p: { data?: IpqcOutcomeEffectView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          const code = row.outcomeCode;
          if (code === '') return '';
          return label('lookup', code);
        },
      },
      {
        field: 'targetStatusSetCode',
        headerName: t('ipqc.effects.targetSet'),
        valueFormatter: (p: { data?: IpqcOutcomeEffectView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          const code = row.targetStatusSetCode;
          if (code === null || code === '') return '';
          const named = label('statusSet', code);
          return named === code ? code : named;
        },
      },
      {
        field: 'targetStatusCode',
        headerName: t('ipqc.effects.targetStatus'),
        valueFormatter: (p: { data?: IpqcOutcomeEffectView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          const code = row.targetStatusCode;
          if (code === null || code === '') return '';
          return label('status', code);
        },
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
    ],
    [label, t],
  );
}
