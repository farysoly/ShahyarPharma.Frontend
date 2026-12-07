import { Alert } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { BatchQcPanel } from './BatchQcPanel';

export function BulkQcTab({
  plannedBatchId,
  unitId,
}: {
  readonly plannedBatchId: number;
  readonly unitId: number | null;
}) {
  const { t } = useTranslation();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <h2 className="font-semibold">{t('production.bulkQc.title')}</h2>
      <Alert>{t('production.bulkQc.hint')}</Alert>
      <div className="flex flex-wrap gap-3">
        <Link to="/quality-control/queue" className="underline">
          {t('nav.qcQueue')}
        </Link>
        <Link to="/ipqc/queue" className="underline">
          {t('nav.ipqcQueue')}
        </Link>
      </div>
      <BatchQcPanel plannedBatchId={plannedBatchId} unitId={unitId} stage="BULK" />
    </section>
  );
}
