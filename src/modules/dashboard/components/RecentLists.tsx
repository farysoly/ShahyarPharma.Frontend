import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatJalaliDate } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { toIdValue } from '../../../shared/ids';
import { useEntityStatusSet } from '../../../shared/pickers';
import { StatusChip } from '../../../shared/ui';
import { batchNumberText, isInitialStatus, PLANNED_BATCH_ENTITY } from '../../planning';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../../quality-assurance';
import { WORKFLOW_PERMISSIONS } from '../../workflow';
import { useDashRecentBatches, useDashRecentDeviations } from '../api';
import { PanelCard } from './DashCard';

export function RecentBatches() {
  const { t } = useTranslation();
  const allowed = usePermissions().has(PRODUCTION_PERMISSIONS.batchView);
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const { statuses } = useEntityStatusSet(PLANNED_BATCH_ENTITY, allowed && canReadSets);
  const query = useDashRecentBatches(allowed);
  if (!allowed) return null;
  return (
    <PanelCard title={t('dash.recent.batches')}>
      {query.isPending ? (
        <Spinner label={t('app.loading')} />
      ) : query.isError ? (
        <Alert variant="destructive">{problemMessage(query.error)}</Alert>
      ) : query.data.length === 0 ? (
        <p className="text-[12.5px] text-muted-foreground">{t('dash.recent.empty')}</p>
      ) : (
        <ul className="grid gap-1">
          {query.data.map((row) => (
            <li key={row.plannedBatchId}>
              <Link
                to="/production/batches/$batchId"
                params={{ batchId: toIdValue(row.plannedBatchId) }}
                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted/70"
              >
                <span className="truncate font-medium">
                  {batchNumberText(t, row.batchNumber, isInitialStatus(statuses, row.statusCode))}
                </span>
                <StatusChip code={row.statusCode} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}

export function RecentDeviations() {
  const { t } = useTranslation();
  const allowed = usePermissions().has(QUALITY_ASSURANCE_PERMISSIONS.deviationView);
  const query = useDashRecentDeviations(allowed);
  if (!allowed) return null;
  return (
    <PanelCard title={t('dash.recent.deviations')}>
      {query.isPending ? (
        <Spinner label={t('app.loading')} />
      ) : query.isError ? (
        <Alert variant="destructive">{problemMessage(query.error)}</Alert>
      ) : query.data.length === 0 ? (
        <p className="text-[12.5px] text-muted-foreground">{t('dash.recent.empty')}</p>
      ) : (
        <ul className="grid gap-1">
          {query.data.map((row) => (
            <li key={row.id}>
              <Link
                to="/quality-assurance/deviations/$deviationId"
                params={{ deviationId: toIdValue(row.id) }}
                className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted/70"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{row.number}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatJalaliDate(row.registeredDate)}
                  </span>
                </span>
                <StatusChip code={row.statusCode} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
