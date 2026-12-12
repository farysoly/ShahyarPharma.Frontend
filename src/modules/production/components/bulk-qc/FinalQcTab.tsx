import { Alert } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { BatchQcPanel } from './BatchQcPanel';

export function FinalQcTab({
  plannedBatchId,
  unitId,
  statusCode,
}: {
  readonly plannedBatchId: number;
  readonly unitId: number | null;
  readonly statusCode: string;
}) {
  const { t } = useTranslation();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h2 className="font-semibold">{t('production.finalQc.title')}</h2>
      <Alert>{t('production.finalQc.hint')}</Alert>
      <div className="flex flex-wrap gap-3">
        <Link to="/ipqc/queue" className="underline">
          {t('nav.ipqcQueue')}
        </Link>
      </div>
      <BatchQcPanel plannedBatchId={plannedBatchId} unitId={unitId} stage="FINAL" statusCode={statusCode} />
    </section>
  );
}
