import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { StatusChip } from '../../../shared/ui';
import {
  useDashDeviationCount,
  useDashHoldLotCount,
  useDashLotBars,
  useDashOosCount,
  useDashOverdueDeviationCount,
  useDashQcQueueCount,
  type DashCountBar,
} from '../api';
import { INVENTORY_PERMISSIONS } from '../../inventory';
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
              style={{
                width: `${String(max === 0 ? 0 : Math.round((bar.count / max) * 100))}%`,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LotStatusPanel() {
  const { t } = useTranslation();
  const granted = usePermissions();
  const allowed = granted.has(INVENTORY_PERMISSIONS.lotView);
  const qcOk = granted.has(QUALITY_CONTROL_PERMISSIONS.sampleManage);
  const lotBars = useDashLotBars(allowed);
  const queue = useDashQcQueueCount(qcOk);
  if (!allowed) return null;
  if (lotBars.isPending && lotBars.bars.length === 0) {
    return (
      <PanelCard title={t('dash.lots.title')}>
        <Spinner label={t('app.loading')} />
      </PanelCard>
    );
  }
  return (
    <PanelCard title={t('dash.lots.title')}>
      <StatusBars bars={lotBars.bars} queryError={lotBars.error} />
      {qcOk && queue.data !== undefined ? (
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          {t('dash.lots.qcQueue')}: {formatInteger(queue.data)}
        </p>
      ) : null}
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
  const statusSetFailed = [hold, deviations].find((q) => q.isError);
  const failed = [hold, overdue, deviations, oos].find((q) => q.isError);
  return (
    <PanelCard title={t('dash.alerts.title')}>
      {items.length > 0 ? (
        <>
          <ul className="grid gap-1.5">
            {items.map((item) => (
              <li key={item.to + item.text}>
                <Link
                  to={item.to}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted/70"
                >
                  <span className={`size-2 shrink-0 rounded-full nav-tone-${item.tone}`} />
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
          {statusSetFailed?.isError === true ? (
            <p className="mt-2 text-[12.5px] text-destructive">{problemMessage(statusSetFailed.error)}</p>
          ) : null}
        </>
      ) : failed?.isError === true ? (
        <p className="text-[12.5px] text-destructive">{problemMessage(failed.error)}</p>
      ) : (
        <p className="text-[12.5px] text-muted-foreground">{t('dash.alerts.none')}</p>
      )}
    </PanelCard>
  );
}
