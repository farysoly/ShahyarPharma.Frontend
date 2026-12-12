import { Alert } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { YieldView } from '../../api';

const aboveTheoreticalCode = 'production.yield.above_theoretical';

export function YieldWarnings({
  data,
}: {
  readonly data: Pick<
    YieldView,
    'warnings' | 'isBelowWarningLimit' | 'isBelowExpected' | 'isAboveTheoretical' | 'warningLimitPct'
  >;
}) {
  const { t } = useTranslation();
  const below = data.isBelowWarningLimit || data.isBelowExpected;
  return (
    <>
      {below && <Alert variant="warning">{t('production.yield.belowLimit')}</Alert>}
      {data.isAboveTheoretical && (
        <Alert variant="warning">{t('error:production.yield.above_theoretical')}</Alert>
      )}
      {data.warningLimitPct === null && (
        <Alert variant="warning">
          {t('production.yield.limitUnset')}{' '}
          <Link to="/production/yield-settings" className="underline">
            {t('production.yieldSettings.openPage')}
          </Link>
        </Alert>
      )}
      {data.warnings
        .filter((w) => w !== aboveTheoreticalCode)
        .map((w) => (
          <Alert key={w} variant="warning">
            {t(`error:${w}`, { defaultValue: t('production.yield.genericWarning') })}
          </Alert>
        ))}
    </>
  );
}
