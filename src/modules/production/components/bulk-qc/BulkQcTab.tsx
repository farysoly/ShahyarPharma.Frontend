import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function BulkQcTab({ plannedBatchId }: { readonly plannedBatchId: number }) {
  const { t } = useTranslation();
  return (
    <section className="grid gap-3">
      <h2 className="font-semibold">{t('production.bulkQc.title')}</h2>
      <Alert>
        {t('production.bulkQc.hint')} — Planning.PlannedBatch /{' '}
        <span dir="ltr" className="font-mono">
          {plannedBatchId}
        </span>
      </Alert>
    </section>
  );
}
