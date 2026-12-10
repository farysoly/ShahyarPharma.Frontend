import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePermissions } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';

import { useCodeLabel } from '../../../shared/labels';
import { PRODUCTION_BATCH_ENTITY } from '../../production';
import { useStatusSet, useStatusSets, WORKFLOW_PERMISSIONS } from '../../workflow';
import type { DashCountBar } from '../api';

export function BatchPipelineStages({ bars }: { readonly bars: readonly DashCountBar[] }) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const sets = useStatusSets({ page: 1, pageSize: 100, isActive: true }, canReadSets);
  const setId =
    (sets.data?.items ?? []).find((row) => row.entityType === PRODUCTION_BATCH_ENTITY)?.id ?? null;
  const detail = useStatusSet(setId, canReadSets);
  const stages = useMemo(() => {
    const byCode = new Map(bars.map((bar) => [bar.code, bar.count]));
    const setRows = (detail.data?.statuses ?? [])
      .filter((row) => row.isActive)
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code));
    const seen = new Set<string>();
    const ordered: { code: string; count: number }[] = [];
    for (const row of setRows) {
      ordered.push({ code: row.code, count: byCode.get(row.code) ?? 0 });
      seen.add(row.code);
    }
    for (const bar of bars) {
      if (!seen.has(bar.code)) ordered.push({ code: bar.code, count: bar.count });
    }
    return ordered;
  }, [bars, detail.data?.statuses]);
  if (stages.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('dash.recent.empty')}</p>;
  }
  return (
    <ol className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(6.5rem,1fr))]">
      {stages.map((stage) => (
        <li
          key={stage.code}
          className="grid justify-items-center gap-1 rounded-lg border border-border bg-muted/30 px-2 py-2.5 text-center"
        >
          <span className="text-lg font-semibold tabular-nums leading-none">
            {formatInteger(stage.count)}
          </span>
          <span className="text-xs font-medium text-foreground">{label('status', stage.code)}</span>
        </li>
      ))}
    </ol>
  );
}
