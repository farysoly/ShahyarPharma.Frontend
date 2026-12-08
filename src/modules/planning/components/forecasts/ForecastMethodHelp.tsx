import { useLookupLabels } from '@shahyar/reference';
import { useTranslation } from 'react-i18next';

const METHOD_CODES = ['AUTO', 'MA3', 'TREND', 'SEASON', 'SNAIVE', 'ETS', 'CROSTON', 'TSB', 'MANUAL'] as const;

export function ForecastMethodHelp() {
  const { t } = useTranslation();
  const methodLabel = useLookupLabels('forecastMethods');
  return (
    <details className="rounded-md border border-border p-3 text-sm">
      <summary className="cursor-pointer font-medium">{t('planning.methodHelp.title')}</summary>
      <dl className="mt-2 grid gap-2">
        {METHOD_CODES.map((code) => (
          <div key={code}>
            <dt className="font-medium">{methodLabel(code)}</dt>
            <dd className="text-muted-foreground">{t(`planning.methodHelp.${code}`)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
