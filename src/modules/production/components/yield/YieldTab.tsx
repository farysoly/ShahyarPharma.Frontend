import { problemMessage } from '@shahyar/api';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { useYield } from '../../api';

export function YieldTab({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const yieldQ = useYield(batchId);
  if (yieldQ.isPending) return <Spinner label={t('app.loading')} />;
  if (yieldQ.isError) return <Alert variant="destructive">{problemMessage(yieldQ.error)}</Alert>;
  const data = yieldQ.data;
  const below = data.isBelowWarningLimit || data.isBelowExpected;
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <h2 className="font-semibold">{t('production.yield.title')}</h2>
      {below && <Alert variant="warning">{t('production.yield.belowLimit')}</Alert>}
      {data.warningLimitPct === null && (
        <Alert variant="warning">
          {t('production.yield.limitPlaceholder')}{' '}
          <Link to="/production/yield-settings" className="underline">
            {t('production.yieldSettings.openPage')}
          </Link>
        </Alert>
      )}
      {data.warnings.map((w) => (
        <Alert key={w} variant="warning">
          {w}
        </Alert>
      ))}
      <dl className="grid gap-2 text-sm">
        <div className="flex gap-2">
          <dt>{t('production.yield.theoretical')}</dt>
          <dd dir="ltr" className="font-mono">
            {formatDecimal(data.theoretical)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt>{t('production.yield.actual')}</dt>
          <dd dir="ltr" className="font-mono">
            {formatDecimal(data.actual)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt>{t('production.yield.pct')}</dt>
          <dd dir="ltr" className="font-mono">
            {formatDecimal(data.yieldPct)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt>{t('production.yield.expected')}</dt>
          <dd dir="ltr" className="font-mono">
            {formatDecimal(data.expectedYieldPct)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt>{t('production.yield.warningLimit')}</dt>
          <dd dir="ltr" className="font-mono">
            {formatDecimal(data.warningLimitPct)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
