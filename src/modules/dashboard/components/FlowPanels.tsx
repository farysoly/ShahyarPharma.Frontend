import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { StatusChip } from '../../../shared/ui';
import {
  useDashBatchPipeline,
  useDashDeviationCount,
  useDashHoldLotCount,
  useDashLotBars,
  useDashOosCount,
  useDashOverdueDeviationCount,
  type DashCountBar,
} from '../api';
import { INVENTORY_PERMISSIONS } from '../../inventory';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../../quality-assurance';
import { QUALITY_CONTROL_PERMISSIONS } from '../../quality-control';
import { PanelCard } from './DashCard';

function StatusBars({
  bars,
  queryError,
}: {
  readonly bars: readonly DashCountBar[];
  readonly queryError?: unknown;
}) {
  const { t } = useTranslation();
  const max = bars.reduce((m, b) => (b.count > m ? b.count : m), 0);
  if (queryError !== undefined) {
    return <Alert variant="destructive">{problemMessage(queryError)}</Alert>;
  }
  if (bars.length === 0) {
    return <p className="text-[12.5px] text-muted-foreground">{t('dash.recent.empty')}</p>;
  }
  return (
    <ul className="grid gap-2.5">
      {bars.map((bar) => (
        <li key={bar.code} className="grid gap-1">
          <div className="flex items-center justify-between gap-2">
            <StatusChip code={bar.code} />
            <span className="text-[12px] font-medium">{formatInteger(bar.count)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: max === 0 ? '0%' : ((bar.count / max) * 100).toFixed(0) + '%' }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LotStatusPanel() {
  const { t } = useTranslation();
  const allowed = usePermissions().has(INVENTORY_PERMISSIONS.lotView);
  const queries = useDashLotBars(allowed);
  const bars = queries.flatMap((q) => (q.data === undefined ? [] : [q.data]));
  const error = queries.find((q) => q.error)?.error;
  if (!allowed) return null;
  if (queries.some((q) => q.isPending) && bars.length === 0) {
    return (
      <PanelCard title={t('dash.lots.title')}>
        <Spinner label={t('app.loading')} />
      </PanelCard>
    );
  }
  return (
    <PanelCard title={t('dash.lots.title')}>
      <StatusBars bars={bars} queryError={error ?? undefined} />
    </PanelCard>
  );
}

export function BatchPipeline() {
  const { t } = useTranslation();
  const allowed = usePermissions().has(PRODUCTION_PERMISSIONS.batchView);
  const query = useDashBatchPipeline(allowed);
  if (!allowed) return null;
  return (
    <PanelCard title={t('dash.pipeline.title')} hint={t('dash.pipeline.sample')}>
      {query.isPending ? (
        <Spinner label={t('app.loading')} />
      ) : (
        <StatusBars bars={query.data?.bars ?? []} queryError={query.isError ? query.error : undefined} />
      )}
    </PanelCard>
  );
}

export function AlertPanel() {
  const { t } = useTranslation();
  const granted = usePermissions();
  const lotOk = granted.has(INVENTORY_PERMISSIONS.lotView);
  const devOk = granted.has(QUALITY_ASSURANCE_PERMISSIONS.deviationView);
  const oosOk = granted.has(QUALITY_CONTROL_PERMISSIONS.oosView);
  const hold = useDashHoldLotCount(lotOk);
  const overdue = useDashOverdueDeviationCount(devOk);
  const deviations = useDashDeviationCount(devOk);
  const oos = useDashOosCount(oosOk);
  const items = useMemo(() => {
    const rows: { to: string; text: string; tone: string }[] = [];
    if (lotOk && (hold.data ?? 0) > 0) {
      rows.push({
        to: '/inventory/lots',
        text: t('dash.alerts.holdLots', { count: formatInteger(hold.data ?? 0) }),
        tone: 'warning',
      });
    }
    if (devOk && (overdue.data ?? 0) > 0) {
      rows.push({
        to: '/quality-assurance/deviations',
        text: t('dash.alerts.overdueDeviations', { count: formatInteger(overdue.data ?? 0) }),
        tone: 'danger',
      });
    } else if (devOk && (deviations.data ?? 0) > 0) {
      rows.push({
        to: '/quality-assurance/deviations',
        text: t('dash.alerts.openDeviations', { count: formatInteger(deviations.data ?? 0) }),
        tone: 'violet',
      });
    }
    if (oosOk && (oos.data ?? 0) > 0) {
      rows.push({
        to: '/quality-control/oos',
        text: t('dash.alerts.openOos', { count: formatInteger(oos.data ?? 0) }),
        tone: 'danger',
      });
    }
    return rows;
  }, [devOk, deviations.data, hold.data, lotOk, oos.data, oosOk, overdue.data, t]);
  if (!lotOk && !devOk && !oosOk) return null;
  const failed = [hold, overdue, deviations, oos].find((q) => q.isError);
  return (
    <PanelCard title={t('dash.alerts.title')}>
      {failed?.isError === true ? (
        <Alert variant="destructive">{problemMessage(failed.error)}</Alert>
      ) : items.length === 0 ? (
        <p className="text-[12.5px] text-muted-foreground">{t('dash.alerts.none')}</p>
      ) : (
        <ul className="grid gap-1.5">
          {items.map((item) => (
            <li key={item.to + item.text}>
              <Link
                to={item.to}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] hover:bg-muted/70"
              >
                <span className={`size-2 shrink-0 rounded-full nav-tone-${item.tone}`} />
                {item.text}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
