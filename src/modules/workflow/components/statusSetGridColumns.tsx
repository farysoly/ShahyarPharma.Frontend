import { useMemo } from 'react';
import type { ValueGetterParams } from 'ag-grid-community';
import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';

import { useCodeLabel } from '../../../shared/labels';
import { StatusChip } from '../../../shared/ui';
import type { StatusDefinitionView, TransitionDefinitionView } from '../api';
import { statusColorToCss } from '../statusColorCss';

function yesNo(t: (k: string) => string, value: boolean) {
  return value ? t('app.yes') : t('app.no');
}

export function useStatusDefinitionColumns(t: (k: string) => string): ColDef<StatusDefinitionView>[] {
  return useMemo(
    () => [
      { field: 'code', headerName: t('workflow.code'), cellClass: 'font-mono' },
      { field: 'name', headerName: t('workflow.name') },
      {
        field: 'color',
        headerName: t('workflow.color'),
        cellRenderer: (p: { data?: StatusDefinitionView | undefined }) =>
          p.data === undefined ? null : (
            <span className="inline-flex items-center gap-2">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: statusColorToCss(p.data.color) }}
              />
              <span className="font-mono text-xs" dir="ltr">
                {p.data.color}
              </span>
            </span>
          ),
      },
      { field: 'sortOrder', headerName: t('workflow.sortOrder') },
      {
        field: 'isInitial',
        headerName: t('workflow.isInitial'),
        valueGetter: (p: ValueGetterParams<StatusDefinitionView>) => yesNo(t, p.data?.isInitial ?? false),
      },
      {
        field: 'isTerminal',
        headerName: t('workflow.isTerminal'),
        valueGetter: (p: ValueGetterParams<StatusDefinitionView>) => yesNo(t, p.data?.isTerminal ?? false),
      },
      {
        colId: 'flags',
        headerName: t('workflow.flags'),
        valueGetter: (p: ValueGetterParams<StatusDefinitionView>) => {
          const s = p.data;
          if (s === undefined) return '';
          const bits = [
            s.isConsumable && t('workflow.flagConsumableShort'),
            s.isAllocatable && t('workflow.flagAllocatableShort'),
            s.isSaleable && t('workflow.flagSaleableShort'),
            s.countsInStock && t('workflow.flagCountsInStockShort'),
            s.isSystemLocked && t('workflow.flagSystemLockedShort'),
          ].filter(Boolean);
          return bits.join('') || '—';
        },
      },
      { field: 'systemMeaning', headerName: t('workflow.systemMeaning'), cellClass: 'font-mono' },
      {
        field: 'isActive',
        headerName: t('workflow.statusCol'),
        cellRenderer: (p: { data?: StatusDefinitionView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
}

export function useTransitionDefinitionColumns(t: (k: string) => string): ColDef<TransitionDefinitionView>[] {
  const { label } = useCodeLabel();
  return useMemo(
    () => [
      { field: 'code', headerName: t('workflow.code'), cellClass: 'font-mono' },
      { field: 'name', headerName: t('workflow.name') },
      {
        colId: 'route',
        headerName: t('workflow.transitionRoute'),
        cellRenderer: (p: { data?: TransitionDefinitionView | undefined }) => {
          if (p.data === undefined) return null;
          return (
            <span className="flex flex-wrap items-center gap-1">
              <StatusChip code={p.data.fromStatusCode} />
              <span aria-hidden>→</span>
              <StatusChip code={p.data.toStatusCode} />
            </span>
          );
        },
      },
      { field: 'permissionCode', headerName: t('workflow.permission'), cellClass: 'font-mono text-xs' },
      {
        field: 'signatureMeaningCode',
        headerName: t('workflow.signatureMeaning'),
        valueFormatter: (p: { data?: TransitionDefinitionView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          const code = row.signatureMeaningCode;
          if (code === null || code === '') return '';
          return label('signMeaning', code);
        },
      },
      {
        field: 'requiresReason',
        headerName: t('workflow.requiresReason'),
        valueGetter: (p: ValueGetterParams<TransitionDefinitionView>) =>
          yesNo(t, p.data?.requiresReason ?? false),
      },
      {
        field: 'isAutomatic',
        headerName: t('workflow.isAutomatic'),
        valueGetter: (p: ValueGetterParams<TransitionDefinitionView>) =>
          yesNo(t, p.data?.isAutomatic ?? false),
      },
      {
        field: 'isActive',
        headerName: t('workflow.statusCol'),
        cellRenderer: (p: { data?: TransitionDefinitionView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [label, t],
  );
}
