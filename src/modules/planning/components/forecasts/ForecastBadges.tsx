import { useLookupLabels } from '@shahyar/reference';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

function tierKey(code: string | null | undefined): string | null {
  if (code === 'NONE' || code === 'SPARSE' || code === 'MEDIUM' || code === 'FULL') {
    return `planning.tier.${code}`;
  }
  return null;
}

export function ForecastBadges({
  abcClass,
  xyzClass,
  dataTier,
  appliedMethod,
  insightCount,
}: {
  readonly abcClass?: string | null;
  readonly xyzClass?: string | null;
  readonly dataTier?: string | null;
  readonly appliedMethod?: string | null;
  readonly insightCount?: number;
}) {
  const { t } = useTranslation();
  const methodLabel = useLookupLabels('forecastMethods');
  const tier = tierKey(dataTier);
  const segment =
    abcClass !== null && abcClass !== undefined && abcClass !== '' ? `${abcClass}${xyzClass ?? ''}` : null;
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {segment !== null ? (
        <Badge variant="outline">
          <span dir="ltr">{segment}</span>
        </Badge>
      ) : null}
      {tier !== null ? <Badge variant="outline">{t(tier)}</Badge> : null}
      {appliedMethod !== null && appliedMethod !== undefined && appliedMethod !== '' ? (
        <Badge variant="outline">{methodLabel(appliedMethod)}</Badge>
      ) : null}
      {insightCount !== undefined && insightCount > 0 ? (
        <Badge variant="outline">{t('planning.workbench.why')}</Badge>
      ) : null}
    </div>
  );
}
