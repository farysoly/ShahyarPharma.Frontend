import { isApiError } from '@shahyar/api';
import { useCan } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { useForecasts, useMpsList } from '../api';
import { PLANNING_PERMISSIONS } from '../permissions';
import {
  nextAction,
  PLANNING_STEPS,
  stepTone,
  type PlanningFlowState,
  type PlanningStepId,
} from '../planningFlow';

const STEP_LABEL: Record<PlanningStepId, string> = {
  sales: 'planning.flow.sales',
  forecast: 'planning.flow.forecast',
  adjust: 'planning.flow.adjust',
  mps: 'planning.flow.mps',
  approve: 'planning.flow.approve',
  batches: 'planning.flow.batches',
};

function usePlanningFlow(): PlanningFlowState {
  const canForecast = useCan(PLANNING_PERMISSIONS.forecastView);
  const canMps = useCan(PLANNING_PERMISSIONS.mpsView);
  const forecasts = useForecasts({}, { enabled: canForecast });
  const mpsList = useMpsList({ page: 1, pageSize: 1, sort: '-id' }, { enabled: canMps });
  const forecastMissing =
    forecasts.isError &&
    isApiError(forecasts.error) &&
    forecasts.error.code === 'planning.forecast.not_found';
  const forecastExists = forecasts.data?.run !== undefined && !forecastMissing;
  const hasAdjustments =
    forecasts.data?.products.some((product) =>
      product.cells.some((cell) => cell.adjustedQty !== null && cell.adjustedQty !== ''),
    ) ?? false;
  const latestMps = mpsList.data?.items[0];
  return {
    forecastExists,
    hasAdjustments,
    mpsExists: (mpsList.data?.total ?? 0) > 0,
    latestMpsId: latestMps?.id ?? null,
    latestMpsIsReadOnly: latestMps?.isReadOnly ?? false,
  };
}

function stepClass(tone: ReturnType<typeof stepTone>): string {
  if (tone === 'current') {
    return 'rounded-md border border-primary bg-primary/10 px-2 py-1 font-semibold';
  }
  if (tone === 'done') {
    return 'rounded-md border border-border bg-background px-2 py-1 text-muted-foreground';
  }
  return 'rounded-md border border-dashed border-border px-2 py-1 text-muted-foreground';
}

export function PlanningStepper({
  current,
  hideNext = false,
}: {
  readonly current: PlanningStepId;
  readonly hideNext?: boolean;
}) {
  const { t } = useTranslation();
  const flow = usePlanningFlow();
  const next = hideNext ? null : nextAction(current, flow);
  return (
    <nav
      aria-label={t('planning.flow.label')}
      className="grid gap-2 rounded-md border border-border bg-muted/40 p-3"
    >
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {PLANNING_STEPS.map((id, index) => {
          const tone = stepTone(id, current, flow);
          return (
            <li key={id} className="flex items-center gap-2">
              {index > 0 ? <span className="text-muted-foreground">/</span> : null}
              <span className={stepClass(tone)}>{`${formatInteger(index + 1)} ${t(STEP_LABEL[id])}`}</span>
            </li>
          );
        })}
      </ol>
      {next !== null ? (
        <p className="text-sm">
          <span className="text-muted-foreground">{t('planning.flow.next')}: </span>
          <Button asChild size="sm">
            {next.to === '/planning/mps/$mpsId' && next.mpsId !== undefined ? (
              <Link to="/planning/mps/$mpsId" params={{ mpsId: toIdValue(next.mpsId) }}>
                {t(next.labelKey)}
              </Link>
            ) : next.to === '/planning/forecasts' ? (
              <Link to="/planning/forecasts">{t(next.labelKey)}</Link>
            ) : next.to === '/planning/planned-batches' ? (
              <Link to="/planning/planned-batches">{t(next.labelKey)}</Link>
            ) : (
              <Link to="/planning/mps">{t(next.labelKey)}</Link>
            )}
          </Button>
        </p>
      ) : null}
    </nav>
  );
}
