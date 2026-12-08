import { useLookupLabels } from '@shahyar/reference';
import { useTranslation } from 'react-i18next';

import type { ForecastCandidateView, ForecastWorkbenchProductSummaryView } from '../../api';
import { pctDisplay, ratioPctDisplay } from '../../qtyDisplay';

function tierKey(code: string): string {
  if (code === 'NONE' || code === 'SPARSE' || code === 'MEDIUM' || code === 'FULL') {
    return `planning.tier.${code}`;
  }
  return 'planning.tier.NONE';
}

export function WorkbenchWhyPanel({
  summary,
  candidates,
}: {
  readonly summary: ForecastWorkbenchProductSummaryView;
  readonly candidates: readonly ForecastCandidateView[];
}) {
  const { t } = useTranslation();
  const methodLabel = useLookupLabels('forecastMethods');
  const why =
    summary.requestedMethod === 'AUTO'
      ? t('planning.workbench.whyAuto', { method: methodLabel(summary.appliedMethod) })
      : summary.requestedMethod !== summary.appliedMethod
        ? t('planning.workbench.whyFallback', {
            requested: methodLabel(summary.requestedMethod),
            applied: methodLabel(summary.appliedMethod),
          })
        : t('planning.workbench.whyFixed', { method: methodLabel(summary.appliedMethod) });
  return (
    <div className="grid gap-3 text-sm">
      <h2 className="font-semibold">{t('planning.workbench.why')}</h2>
      <p>{why}</p>
      <dl className="grid gap-2 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.requested')}>
            {t('planning.workbench.requested')}
          </dt>
          <dd>{methodLabel(summary.requestedMethod)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.applied')}>
            {t('planning.workbench.applied')}
          </dt>
          <dd>{methodLabel(summary.appliedMethod)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t(tierKey(summary.dataTier))}>
            {t('planning.workbench.tier')}
          </dt>
          <dd>{t(tierKey(summary.dataTier))}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.segmentHelp')}>
            {t('planning.workbench.segment')}
          </dt>
          <dd>
            <span dir="ltr">
              {summary.abcClass}
              {summary.xyzClass}
            </span>
            <span className="ms-2 text-xs text-muted-foreground">{t('planning.workbench.segmentHelp')}</span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.accuracy')}>
            {t('planning.accuracy')}
          </dt>
          <dd className="num">{pctDisplay(summary.accuracyPct)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.wape')}>
            {t('planning.workbench.wape')}
          </dt>
          <dd className="num">{ratioPctDisplay(summary.wape)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.bias')}>
            {t('planning.workbench.bias')}
          </dt>
          <dd className="num">{ratioPctDisplay(summary.bias)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground" title={t('planning.workbench.fva')}>
            {t('planning.workbench.fva')}
          </dt>
          <dd className="num">{pctDisplay(summary.fvaPct)}</dd>
        </div>
      </dl>
      {candidates.length > 0 ? (
        <table className="w-full text-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th className="py-1 text-start">{t('planning.method')}</th>
              <th className="py-1 text-start">{t('planning.workbench.wape')}</th>
              <th className="py-1 text-start">{t('planning.workbench.bias')}</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((row) => (
              <tr key={row.methodCode}>
                <td className="py-1">{methodLabel(row.methodCode)}</td>
                <td className="num py-1">{ratioPctDisplay(row.wape)}</td>
                <td className="num py-1">{ratioPctDisplay(row.bias)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
