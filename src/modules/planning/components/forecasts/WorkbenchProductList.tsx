import { formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { ForecastWorkbenchProductSummaryView } from '../../api';
import { pctDisplay } from '../../qtyDisplay';

function severityClass(severity: string): string {
  if (severity === 'high') return 'border-destructive/40 bg-destructive/10';
  if (severity === 'warning') return 'border-amber-400/50 bg-amber-50 dark:bg-amber-950/30';
  return 'border-border bg-card';
}

export function WorkbenchProductList({
  products,
  selectedId,
  onSelect,
}: {
  readonly products: readonly ForecastWorkbenchProductSummaryView[];
  readonly selectedId: number | null;
  readonly onSelect: (productId: number) => void;
}) {
  const { t } = useTranslation();
  const methodLabel = useLookupLabels('forecastMethods');
  if (products.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('planning.noData')}</p>;
  }
  return (
    <div className="grid gap-2">
      <p className="text-[11px] text-muted-foreground">{t('planning.workbench.segmentHelp')}</p>
      <ul className="grid max-h-[calc(100vh-16rem)] gap-1 overflow-auto">
        {products.map((product) => {
          const selected = product.productId === selectedId;
          const needsReview = product.topSeverity === 'high' || product.topSeverity === 'warning';
          return (
            <li key={product.productId}>
              <button
                type="button"
                className={`w-full rounded-md border px-3 py-2 text-start ${severityClass(product.topSeverity)} ${
                  selected ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => {
                  onSelect(product.productId);
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">{product.productName}</div>
                    <div dir="ltr" className="font-mono text-[11px] text-muted-foreground">
                      {product.productCode}
                    </div>
                  </div>
                  <Badge variant="outline">
                    {needsReview ? t('planning.workbench.needsReview') : t('planning.workbench.ok')}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                  <span>{methodLabel(product.appliedMethod)}</span>
                  <span dir="ltr">
                    {product.abcClass}
                    {product.xyzClass}
                  </span>
                  <span>
                    {t('planning.accuracy')}: <span className="num">{pctDisplay(product.accuracyPct)}</span>
                  </span>
                  <span>
                    {t(`planning.severity.${product.topSeverity}`)}
                    {product.insightCount > 0 ? ` · ${formatInteger(product.insightCount)}` : ''}
                  </span>
                </div>
                {needsReview ? (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {product.dataTier === 'NONE' || product.dataTier === 'SPARSE'
                      ? t(`planning.tier.${product.dataTier}`)
                      : t('planning.workbench.needsReview')}
                  </p>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
