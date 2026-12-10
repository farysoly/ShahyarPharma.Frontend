import { isApiError, problemMessage } from '@shahyar/api';
import { Can, useCan } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime, toLatinDigits } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../shared/list';
import {
  useForecasts,
  useRunForecast,
  useSetProductForecastMethod,
  type ForecastMatrixCellView,
  type ForecastMatrixProductView,
} from '../api';
import { AdjustForecastDialog } from '../components/forecasts/AdjustForecastDialog';
import { ForecastMatrix, lastMonthWithActual } from '../components/forecasts/ForecastMatrix';
import { ForecastMethodHelp } from '../components/forecasts/ForecastMethodHelp';
import { RunForecastDialog } from '../components/forecasts/RunForecastDialog';
import { PlanningStepper } from '../components/PlanningStepper';
import { monthLabel } from '../monthLabel';
import { PLANNING_PERMISSIONS } from '../permissions';
import { currentStepOnForecastPage } from '../planningFlow';

export function ForecastsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canRun = useCan(PLANNING_PERMISSIONS.forecastRun);
  const canAdjust = useCan(PLANNING_PERMISSIONS.forecastAdjust);
  const forecasts = useForecasts({});
  const setMethod = useSetProductForecastMethod();
  const rerun = useRunForecast();
  const [runOpen, setRunOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustedNotice, setAdjustedNotice] = useState(false);
  const [product, setProduct] = useState<ForecastMatrixProductView | null>(null);
  const [cell, setCell] = useState<ForecastMatrixCellView | null>(null);
  const run = forecasts.data?.run;
  const methodBusy = setMethod.isPending || rerun.isPending;
  const suggestedBase = useMemo(
    () => (forecasts.data === undefined ? null : lastMonthWithActual(forecasts.data)),
    [forecasts.data],
  );
  const defaultYear =
    suggestedBase !== null
      ? toLatinDigits(formatInteger(suggestedBase.year))
      : run !== undefined
        ? toLatinDigits(formatInteger(run.baseYear))
        : undefined;
  const defaultMonth =
    suggestedBase !== null
      ? toLatinDigits(formatInteger(suggestedBase.month))
      : run !== undefined
        ? toLatinDigits(formatInteger(run.baseMonth))
        : undefined;
  const hasAdjustments =
    forecasts.data?.products.some((row) =>
      row.cells.some((item) => item.adjustedQty !== null && item.adjustedQty !== ''),
    ) ?? false;
  const flowCurrent = currentStepOnForecastPage({
    forecastExists: run !== undefined,
    hasAdjustments,
    mpsExists: false,
    latestMpsId: null,
    latestMpsIsReadOnly: false,
  });
  const notFound =
    forecasts.isError &&
    isApiError(forecasts.error) &&
    forecasts.error.code === 'planning.forecast.not_found';
  const isEmpty = notFound || (forecasts.data === undefined && !forecasts.isPending && !forecasts.isError);
  return (
    <>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.forecasts.title')}</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                void navigate({ to: '/planning/forecasts/workbench' });
              }}
            >
              {t('planning.workbench.open')}
            </Button>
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
        <PlanningStepper current={flowCurrent} />
        {hasAdjustments ? <Alert variant="warning">{t('planning.forecast.rerunWarn')}</Alert> : null}
        {adjustedNotice ? (
          <Alert>
            {t('planning.forecast.applyToMps')}{' '}
            <Link to="/planning/mps" className="underline">
              {t('planning.flow.goMps')}
            </Link>
          </Alert>
        ) : null}
        {forecasts.isPending ? <Spinner label={t('app.loading')} /> : null}
        {forecasts.isError && !notFound ? (
          <Alert variant="destructive">{problemMessage(forecasts.error)}</Alert>
        ) : null}
        {setMethod.isError ? <Alert variant="destructive">{problemMessage(setMethod.error)}</Alert> : null}
        {rerun.isError ? <Alert variant="destructive">{problemMessage(rerun.error)}</Alert> : null}
        {methodBusy ? <p className="text-sm text-muted-foreground">{t('planning.recalculating')}</p> : null}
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
              <dd className="num">{formatInteger(run.horizonMonths)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t('planning.historyMonths')}</dt>
              <dd className="num">{formatInteger(run.historyMonths)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t('planning.runAt')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatJalaliDateTime(run.runAtUtc)}
              </dd>
            </div>
          </dl>
        )}
        {forecasts.data !== undefined ? <ForecastMethodHelp /> : null}
        {forecasts.data !== undefined && (
          <ForecastMatrix
            data={forecasts.data}
            canRun={canRun}
            canAdjust={canAdjust}
            methodBusy={methodBusy}
            methodFailed={setMethod.isError || rerun.isError}
            onMethodChange={(p, code) => {
              setMethod.mutate(
                { productId: p.productId, body: { methodCode: code } },
                {
                  onSuccess: () => {
                    if (run === undefined) return;
                    rerun.mutate({
                      baseYear: run.baseYear,
                      baseMonth: run.baseMonth,
                      horizonMonths: run.horizonMonths,
                      productIds: [p.productId],
                    });
                  },
                },
              );
            }}
            onAdjust={(p, c) => {
              if (c.isHistory) return;
              setProduct(p);
              setCell(c);
              setAdjustOpen(true);
            }}
          />
        )}
      </div>
      <RunForecastDialog
        open={runOpen}
        onOpenChange={setRunOpen}
        {...(defaultYear === undefined ? {} : { defaultYear })}
        {...(defaultMonth === undefined ? {} : { defaultMonth })}
        {...(run === undefined ? {} : { defaultHorizon: toLatinDigits(formatInteger(run.horizonMonths)) })}
        {...(suggestedBase === null
          ? {}
          : { suggestedLabel: monthLabel(t, suggestedBase.year, suggestedBase.month) })}
      />
      <AdjustForecastDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        product={product}
        cell={cell}
        onAdjusted={() => {
          setAdjustedNotice(true);
        }}
      />
    </>
  );
}
