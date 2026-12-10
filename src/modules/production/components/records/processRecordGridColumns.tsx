import type { ColDef } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import type { ProcessRecordView } from '../../api';

export function useProcessRecordGridColumns(t: (k: string) => string): ColDef<ProcessRecordView>[] {
  return useMemo(
    () => [
      {
        field: 'stepNo',
        headerName: t('production.definitions.stepNo'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.stepNo),
      },
      { field: 'stepName', headerName: t('production.records.step') },
      {
        field: 'startedAtUtc',
        headerName: t('production.records.startedAt'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          emptyCell(formatJalaliDateTime(p.data?.startedAtUtc)),
      },
      {
        field: 'endedAtUtc',
        headerName: t('production.records.endedAt'),
        valueFormatter: (p: { data?: ProcessRecordView | undefined }) =>
          emptyCell(formatJalaliDateTime(p.data?.endedAtUtc)),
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
          p.data?.checkedById === null || p.data === undefined
            ? emptyCell(null)
            : formatInteger(p.data.checkedById),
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
