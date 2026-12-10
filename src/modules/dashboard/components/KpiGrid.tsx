import { usePermissions } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import {
  useDashBatchCount,
  useDashDeviationCount,
  useDashLotCount,
  useDashMpsCount,
  useDashOosCount,
  useDashQcQueueCount,
} from '../api';
import { INVENTORY_PERMISSIONS } from '../../inventory';
import { PLANNING_PERMISSIONS } from '../../planning';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../../quality-assurance';
import { QUALITY_CONTROL_PERMISSIONS } from '../../quality-control';
import { CountCard } from './DashCard';

export function KpiGrid() {
  const { t } = useTranslation();
  const granted = usePermissions();
  const mpsOk = granted.has(PLANNING_PERMISSIONS.mpsView);
  const batchOk = granted.has(PRODUCTION_PERMISSIONS.batchView);
  const lotOk = granted.has(INVENTORY_PERMISSIONS.lotView);
  const devOk = granted.has(QUALITY_ASSURANCE_PERMISSIONS.deviationView);
  const oosOk = granted.has(QUALITY_CONTROL_PERMISSIONS.oosView);
  const qcOk = granted.has(QUALITY_CONTROL_PERMISSIONS.sampleManage);
  const mps = useDashMpsCount(mpsOk);
  const batches = useDashBatchCount(batchOk);
  const lots = useDashLotCount(lotOk);
  const deviations = useDashDeviationCount(devOk);
  const oos = useDashOosCount(oosOk);
  const queue = useDashQcQueueCount(qcOk);
  return (
    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(11.5rem,1fr))]">
      {mpsOk && <CountCard label={t('dash.kpi.mps')} query={mps} to="/planning/mps" tone="info" />}
      {batchOk && (
        <CountCard label={t('dash.kpi.batches')} query={batches} to="/production/batches" tone="success" />
      )}
      {lotOk && <CountCard label={t('dash.kpi.lots')} query={lots} to="/inventory/lots" tone="warning" />}
      {devOk && (
        <CountCard
          label={t('dash.kpi.deviations')}
          query={deviations}
          to="/quality-assurance/deviations"
          tone="violet"
        />
      )}
      {oosOk && <CountCard label={t('dash.kpi.oos')} query={oos} to="/quality-control/oos" tone="danger" />}
      {qcOk && (
        <CountCard label={t('dash.kpi.qcQueue')} query={queue} to="/quality-control/queue" tone="muted" />
      )}
    </div>
  );
}
