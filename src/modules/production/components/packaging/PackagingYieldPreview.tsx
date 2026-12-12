import { problemMessage } from '@shahyar/api';
import { formatDecimal } from '@shahyar/lib';
import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { YieldView } from '../../api';
import { YieldWarnings } from '../yield/YieldWarnings';

export function PackagingYieldPreview({
  data,
  isError,
  error,
}: {
  readonly data: YieldView | undefined;
  readonly isError: boolean;
  readonly error: unknown;
}) {
  const { t } = useTranslation();
  return (
    <section className="grid gap-2 rounded-md border border-border p-3">
      <h3 className="text-sm font-semibold">{t('production.packaging.yieldPreview')}</h3>
      {isError && <Alert variant="destructive">{problemMessage(error)}</Alert>}
      {data === undefined ? null : (
        <>
          <p className="text-sm">
            {t('production.packaging.yieldPreview.actual', {
              actual: formatDecimal(data.actual),
              theoretical: formatDecimal(data.theoretical),
              pct: formatDecimal(data.yieldPct),
            })}
          </p>
          {data.theoreticalIsPrimaryPack === true ? (
            <p className="text-xs text-muted-foreground">
              {t('production.packaging.theoreticalIsPrimaryPack')}
            </p>
          ) : null}
          <YieldWarnings data={data} />
        </>
      )}
    </section>
  );
}
