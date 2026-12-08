import { isApiError, problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { useCan } from '@shahyar/gmp';
import { Alert, Spinner } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, FilterBar, SearchField } from '../../../shared/list';
import {
  useDemandSignals,
  useForecasts,
  useForecastWorkbench,
  useForecastWorkbenchProduct,
  type ForecastInsightView,
  type ForecastMatrixCellView,
  type ForecastMatrixProductView,
} from '../api';
import { AdjustForecastDialog } from '../components/forecasts/AdjustForecastDialog';
import { ForecastSeriesChart } from '../components/forecasts/ForecastSeriesChart';
import { WorkbenchInsightList } from '../components/forecasts/WorkbenchInsightList';
import { WorkbenchProductList } from '../components/forecasts/WorkbenchProductList';
import { WorkbenchWhyPanel } from '../components/forecasts/WorkbenchWhyPanel';
import { PLANNING_PERMISSIONS } from '../permissions';

export function ForecastWorkbenchPage() {
  const { t } = useTranslation();
  const canAdjust = useCan(PLANNING_PERMISSIONS.forecastAdjust);
  const list = useForecastWorkbench({});
  const forecasts = useForecasts({});
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [product, setProduct] = useState<ForecastMatrixProductView | null>(null);
  const [cell, setCell] = useState<ForecastMatrixCellView | null>(null);
  const [suggestedQty, setSuggestedQty] = useState<string | null>(null);
  const productId = selectedId ?? list.data?.products[0]?.productId ?? null;
  const detail = useForecastWorkbenchProduct(productId);
  const signals = useDemandSignals(productId === null ? {} : { productId });
  const notFound =
    list.isError && isApiError(list.error) && list.error.code === 'planning.forecast.not_found';
  const products = useMemo(() => {
    const rows = list.data?.products ?? [];
    const q = search.trim();
    if (q === '') return rows;
    return rows.filter(
      (p) => p.productCode.includes(q) || p.productName.includes(q) || (p.categoryCode ?? '').includes(q),
    );
  }, [list.data?.products, search]);
  const applyInsight = (insight: ForecastInsightView) => {
    const matrix = forecasts.data;
    if (matrix === undefined || productId === null) return;
    const row = matrix.products.find((p) => p.productId === productId) ?? null;
    if (row === null) return;
    const target =
      insight.year !== null && insight.month !== null
        ? row.cells.find((c) => !c.isHistory && c.year === insight.year && c.month === insight.month)
        : row.cells.find((c) => !c.isHistory);
    if (target === undefined) return;
    setProduct(row);
    setCell(target);
    setSuggestedQty(insight.suggestedQty);
    setAdjustOpen(true);
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.workbench.title')}</h1>
          <ProvenanceToggle />
        </div>
        <p className="text-sm text-muted-foreground">{t('planning.workbench.intro')}</p>
        {list.isPending ? <Spinner label={t('app.loading')} /> : null}
        {list.isError && !notFound ? <Alert variant="destructive">{problemMessage(list.error)}</Alert> : null}
        {notFound ? (
          <EmptyState
            icon="sparkles"
            title={t('planning.workbench.empty.title')}
            text={t('planning.workbench.empty.text')}
            cta={t('planning.run')}
            ctaTo="/planning/forecasts"
          />
        ) : null}
        {list.data !== undefined && (
          <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
            <div className="grid gap-3">
              <FilterBar>
                <SearchField value={search} onChange={setSearch} placeholder={t('planning.searchProduct')} />
              </FilterBar>
              <WorkbenchProductList products={products} selectedId={productId} onSelect={setSelectedId} />
            </div>
            <div className="grid gap-4">
              {detail.isPending ? <Spinner label={t('app.loading')} /> : null}
              {detail.isError ? <Alert variant="destructive">{problemMessage(detail.error)}</Alert> : null}
              {detail.data === undefined && !detail.isPending ? (
                <p className="text-sm text-muted-foreground">{t('planning.workbench.noProduct')}</p>
              ) : null}
              {detail.data !== undefined && (
                <>
                  <h2 className="text-lg font-semibold">{detail.data.summary.productName}</h2>
                  <ForecastSeriesChart
                    series={detail.data.series}
                    signals={signals.data?.items ?? []}
                    openOrders={detail.data.openOrders}
                  />
                  <WorkbenchWhyPanel summary={detail.data.summary} candidates={detail.data.candidates} />
                  <WorkbenchInsightList
                    insights={detail.data.insights}
                    canApply={canAdjust}
                    onApply={applyInsight}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <AdjustForecastDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        product={product}
        cell={cell}
        suggestedQty={suggestedQty}
      />
    </ProvenanceProvider>
  );
}
