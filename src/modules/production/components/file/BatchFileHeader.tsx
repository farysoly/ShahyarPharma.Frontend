import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { Can, StatusBadge } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { ProductionBatchView } from '../../api';
import { PRODUCTION_PERMISSIONS } from '../../permissions';

export function BatchFileHeader({
  batch,
  onStart,
}: {
  readonly batch: ProductionBatchView;
  readonly onStart: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{t('production.file.title')}</h1>
        <div className="flex flex-wrap gap-2">
          <Can permission="QualityAssurance.Batch.Release">
            <Link
              to="/quality-assurance/release/$batchId"
              params={{ batchId: formatInteger(batch.plannedBatchId) }}
              className="underline"
            >
              {t('production.file.release')}
            </Link>
          </Can>
          {batch.isStarted ? null : (
            <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
              <Button onClick={onStart}>{t('production.batches.start')}</Button>
            </Can>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span dir="ltr" className="font-mono">
          {batch.batchNumber ?? ''}
        </span>
        <span dir="ltr" className="font-mono">
          {formatInteger(batch.productId)}
        </span>
        <StatusBadge isActive label={batch.statusCode} />
        {batch.lineCode !== null && batch.lineCode !== '' && (
          <span dir="ltr" className="font-mono">
            {batch.lineCode}
          </span>
        )}
        <span>{formatJalaliDateTime(batch.startedAtUtc)}</span>
        <span dir="ltr" className="font-mono">
          {formatDecimal(batch.actualBatchSize)}
        </span>
      </div>
      {batch.activeHold !== null && (
        <Alert variant="warning">
          {t('production.file.onHold')}
          {batch.activeHold.note === null || batch.activeHold.note === ''
            ? ''
            : ` — ${batch.activeHold.note}`}
        </Alert>
      )}
    </div>
  );
}
