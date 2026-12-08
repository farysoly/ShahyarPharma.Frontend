import { formatInteger } from '@shahyar/lib';
import { Badge, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { ForecastInsightView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';

export function WorkbenchInsightList({
  insights,
  canApply,
  onApply,
}: {
  readonly insights: readonly ForecastInsightView[];
  readonly canApply: boolean;
  readonly onApply: (insight: ForecastInsightView) => void;
}) {
  const { t } = useTranslation();
  if (insights.length === 0) {
    return null;
  }
  return (
    <ul className="grid gap-2">
      {insights.map((insight, index) => {
        const applyable = insight.suggestedQty !== null && insight.suggestedQty !== '';
        return (
          <li key={`${insight.code}-${formatInteger(index)}`} className="rounded-md border border-border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{t(`planning.severity.${insight.severity}`)}</Badge>
              <span className="font-medium">{insight.titleFa}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{insight.detailFa}</p>
            {insight.year !== null && insight.month !== null ? (
              <p className="mt-1 text-xs">{monthLabel(t, insight.year, insight.month)}</p>
            ) : null}
            {applyable ? (
              <p className="mt-1 text-sm">
                {t('planning.quantity')}: <span className="num">{qtyDisplay(insight.suggestedQty)}</span>
              </p>
            ) : null}
            {canApply && applyable ? (
              <Button
                className="mt-2"
                size="sm"
                onClick={() => {
                  onApply(insight);
                }}
              >
                {t('planning.workbench.apply')}
              </Button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
