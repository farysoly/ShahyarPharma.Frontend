import { isApiError, problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can, useCan } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../shared/list';
import { useForecasts, type ForecastMatrixCellView, type ForecastMatrixProductView } from '../api';
import { AdjustForecastDialog } from '../components/forecasts/AdjustForecastDialog';
import { ForecastMatrix } from '../components/forecasts/ForecastMatrix';
import { RunForecastDialog } from '../components/forecasts/RunForecastDialog';
import { monthLabel } from '../monthLabel';
import { PLANNING_PERMISSIONS } from '../permissions';

export function ForecastsPage() {
  const { t } = useTranslation();
  const canRun = useCan(PLANNING_PERMISSIONS.forecastRun);
  const canAdjust = useCan(PLANNING_PERMISSIONS.forecastAdjust);
  const forecasts = useForecasts({});
  const [runOpen, setRunOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [product, setProduct] = useState<ForecastMatrixProductView | null>(null);
  const [cell, setCell] = useState<ForecastMatrixCellView | null>(null);
  const run = forecasts.data?.run;
  const notFound =
    forecasts.isError &&
    isApiError(forecasts.error) &&
    forecasts.error.code === 'planning.forecast.not_found';
  const isEmpty = notFound || (forecasts.data === undefined && !forecasts.isPending && !forecasts.isError);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.forecasts.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={PLANNING_PERMISSIONS.forecastRun}>
              <Button
                onClick={() => {
                  setRunOpen(true);
                }}
              >
                {t('planning.run')}
              </Button>
            </Can>
          </div>
        </div>
        {forecasts.isPending ? <Spinner label={t('app.loading')} /> : null}
        {forecasts.isError && !notFound ? (
          <Alert variant="destructive">{problemMessage(forecasts.error)}</Alert>
        ) : null}
        {isEmpty ? (
          <EmptyState
            icon="sparkles"
            title={t('planning.forecasts.empty.title')}
            text={canRun ? t('planning.forecasts.empty.text') : t('list.empty.askAdmin')}
            {...(canRun
              ? {
                  cta: t('planning.run'),
                  onCta: () => {
                    setRunOpen(true);
                  },
                }
              : {})}
          />
        ) : null}
        {run !== undefined && (
          <dl className="grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">{t('planning.baseMonth')}</dt>
              <dd>{monthLabel(t, run.baseYear, run.baseMonth)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t('planning.horizon')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatInteger(run.horizonMonths)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t('planning.historyMonths')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatInteger(run.historyMonths)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t('planning.runAt')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatJalaliDateTime(run.runAtUtc)}
              </dd>
            </div>
          </dl>
        )}
        {forecasts.data !== undefined && (
          <ForecastMatrix
            data={forecasts.data}
            canRun={canRun}
            canAdjust={canAdjust}
            onAdjust={(p, c) => {
              if (c.isHistory) return;
              setProduct(p);
              setCell(c);
              setAdjustOpen(true);
            }}
          />
        )}
      </div>
      <RunForecastDialog open={runOpen} onOpenChange={setRunOpen} />
      <AdjustForecastDialog open={adjustOpen} onOpenChange={setAdjustOpen} product={product} cell={cell} />
    </ProvenanceProvider>
  );
}
