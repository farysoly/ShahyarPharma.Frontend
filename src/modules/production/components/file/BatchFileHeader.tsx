import { formatDecimal, formatJalaliDateTime } from '@shahyar/lib';
import { Can } from '@shahyar/gmp';
import { Alert } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useEntityLabels, useEntityStatusSet } from '../../../../shared/pickers';
import { Skeleton, StatusChip } from '../../../../shared/ui';
import { batchNumberText, isInitialStatus, PLANNED_BATCH_ENTITY } from '../../../planning';
import type { ProductionBatchView } from '../../api';

export function BatchFileHeader({ batch }: { readonly batch: ProductionBatchView }) {
  const { t } = useTranslation();
  const { itemLabel, itemLabelsPending } = useEntityLabels({ itemIds: [batch.productId] });
  const { statuses } = useEntityStatusSet(PLANNED_BATCH_ENTITY);
  const number = batch.batchNumber?.trim() ?? '';
  const numberText = batchNumberText(t, batch.batchNumber, isInitialStatus(statuses, batch.statusCode));
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{t('production.file.title')}</h1>
        <div className="flex flex-wrap gap-2">
          <Can permission="QualityAssurance.Batch.Release">
            <Link
              to="/quality-assurance/release/$batchId"
              params={{ batchId: toIdValue(batch.plannedBatchId) }}
              className="underline"
            >
              {t('production.file.release')}
            </Link>
          </Can>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {number === '' ? (
          <span>{numberText}</span>
        ) : (
          <span dir="ltr" className="font-mono">
            {numberText}
          </span>
        )}
        {itemLabelsPending ? <Skeleton className="h-4 w-36" /> : <span>{itemLabel(batch.productId)}</span>}
        <StatusChip code={batch.statusCode} />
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
