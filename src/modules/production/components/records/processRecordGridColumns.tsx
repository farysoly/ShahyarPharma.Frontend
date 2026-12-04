import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import type { ProcessRecordView } from '../../api';

export function useProcessRecordGridColumns(t: (k: string) => string): ColDef<ProcessRecordView>[] {
  return useMemo(
    () => [
      {
        field: 'stepNo',
        headerName: t('production.definitions.stepNo'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.stepNo),
      },
      { field: 'stepName', headerName: t('production.records.step') },
      {
        field: 'startedAtUtc',
        headerName: t('production.records.startedAt'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          formatJalaliDateTime(p.data?.startedAtUtc),
      },
      {
        field: 'endedAtUtc',
        headerName: t('production.records.endedAt'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          formatJalaliDateTime(p.data?.endedAtUtc),
      },
      {
        field: 'operatorId',
        headerName: t('production.records.operator'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.operatorId),
      },
      {
        field: 'checkedById',
        headerName: t('production.records.checkedBy'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          p.data?.checkedById === null || p.data === undefined ? '' : formatInteger(p.data.checkedById),
      },
      {
        field: 'isStepCritical',
        headerName: t('production.records.critical'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          p.data?.isStepCritical === true ? t('production.records.critical') : '',
      },
    ],
    [t],
  );
}
