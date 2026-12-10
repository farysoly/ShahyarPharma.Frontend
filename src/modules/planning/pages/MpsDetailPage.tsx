import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BackToListLink, StatusChip } from '../../../shared/ui';
import { useCalculateMps, useMps } from '../api';
import { EditMpsLinesDialog } from '../components/mps/EditMpsLinesDialog';
import { MpsMatrix } from '../components/mps/MpsMatrix';
import { MpsPlannedBatchesSection } from '../components/mps/MpsPlannedBatchesSection';
import { MpsStatusActions } from '../components/mps/MpsStatusActions';
import { PlanningStepper } from '../components/PlanningStepper';
import { monthLabel } from '../monthLabel';
import { PLANNING_PERMISSIONS } from '../permissions';
import { currentStepOnMpsDetail } from '../planningFlow';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = (source as Record<string, unknown>)[key];
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function MpsDetailPage() {
  const { t } = useTranslation();
  const mpsId = integerFromUnknown(useParams({ strict: false }), 'mpsId');
  const detail = useMps(mpsId);
  const calculate = useCalculateMps();
  const [editing, setEditing] = useState(false);
  if (mpsId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  const readOnly = data?.isReadOnly ?? false;
  const source = data?.forecastSource ?? null;
  const forecastStale = source !== null && !source.isLatest;
  const forecastMissing =
    data !== undefined &&
    source === null &&
    data.latestForecastRunId !== null &&
    data.latestForecastRunId !== undefined;
  const horizonShorter = data !== undefined && source !== null && source.horizonMonths > data.horizonMonths;
  const step = data === undefined ? 'mps' : currentStepOnMpsDetail(data.isReadOnly);
  return (
    <>
      <div className="grid gap-4">
        <BackToListLink to="/planning/mps">{t('planning.backToList')}</BackToListLink>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {calculate.isError && <Alert variant="destructive">{problemMessage(calculate.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">
                <span dir="ltr" className="font-mono">
                  {data.number}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip code={data.statusCode} />
              </div>
            </div>
            <PlanningStepper current={step} hideNext={step === 'mps'} />
            <dl className="grid gap-1 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">{t('planning.periodFrom')}</dt>
                <dd>{monthLabel(t, data.periodFromYear, data.periodFromMonth)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t('planning.horizon')}</dt>
                <dd dir="ltr" className="font-mono">
                  {formatInteger(data.horizonMonths)}
                </dd>
              </div>
              {data.notes !== null && data.notes !== '' && (
                <div>
                  <dt className="text-muted-foreground">{t('planning.notes')}</dt>
                  <dd>{data.notes}</dd>
                </div>
              )}
            </dl>
            <section className="grid gap-1 rounded-md border border-border p-3 text-sm">
              <h2 className="font-semibold">{t('planning.mps.forecastSource')}</h2>
              {source === null ? (
                <p className="text-muted-foreground">{t('planning.noForecastRun')}</p>
              ) : (
                <dl className="grid gap-1 sm:grid-cols-3">
                  <div>
                    <dt className="text-muted-foreground">{t('planning.baseMonth')}</dt>
                    <dd>{monthLabel(t, source.baseYear, source.baseMonth)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t('planning.horizon')}</dt>
                    <dd dir="ltr" className="font-mono">
                      {formatInteger(source.horizonMonths)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t('planning.runAt')}</dt>
                    <dd dir="ltr" className="font-mono">
                      {formatJalaliDateTime(source.runAtUtc)}
                    </dd>
                  </div>
                </dl>
              )}
            </section>
            {forecastStale ? <Alert variant="warning">{t('planning.mps.forecastStale')}</Alert> : null}
            {forecastMissing ? <Alert variant="warning">{t('planning.mps.forecastMissing')}</Alert> : null}
            {horizonShorter ? (
              <Alert>
                {t('planning.mps.horizonShorter', {
                  forecastMonths: formatInteger(source.horizonMonths),
                  mpsMonths: formatInteger(data.horizonMonths),
                })}
              </Alert>
            ) : null}
            {calculate.isSuccess ? <Alert>{t('planning.mps.calculatedNotice')}</Alert> : null}
            <div className="flex flex-wrap gap-2">
              <Can permission={PLANNING_PERMISSIONS.mpsManage}>
                <Button
                  disabled={readOnly || calculate.isPending}
                  onClick={() => {
                    calculate.mutate({ id: data.id, rowVersion: data.rowVersion });
                  }}
                >
                  {t('planning.calculate')}
                </Button>
              </Can>
              <Can permission={PLANNING_PERMISSIONS.mpsManage}>
                <Button
                  variant="outline"
                  disabled={readOnly}
                  onClick={() => {
                    setEditing(true);
                  }}
                >
                  {t('planning.editLines')}
                </Button>
              </Can>
            </div>
            <MpsStatusActions
              mps={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <MpsMatrix mps={data} />
            <MpsPlannedBatchesSection mpsId={data.id} />
            <EditMpsLinesDialog open={editing} onOpenChange={setEditing} mps={data} />
          </>
        )}
      </div>
    </>
  );
}
