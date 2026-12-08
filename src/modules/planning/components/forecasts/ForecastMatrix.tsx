import { formatInteger, toLatinDigits } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  ForecastMatrixCellView,
  ForecastMatrixMonthView,
  ForecastMatrixProductView,
  ForecastMatrixView,
} from '../../api';
import { pctDisplay } from '../../qtyDisplay';
import { ForecastBadges } from './ForecastBadges';
import { ForecastCell } from './ForecastCell';
import { ForecastMethodSelect } from './ForecastMethodSelect';

const RECENT_HISTORY = 4;

function cellOf(
  product: ForecastMatrixProductView,
  month: ForecastMatrixMonthView,
): ForecastMatrixCellView | null {
  return product.cells.find((c) => c.year === month.year && c.month === month.month) ?? null;
}

export function ForecastMatrix({
  data,
  canRun,
  canAdjust,
  methodBusy,
  methodFailed,
  onMethodChange,
  onAdjust,
}: {
  readonly data: ForecastMatrixView;
  readonly canRun: boolean;
  readonly canAdjust: boolean;
  readonly methodBusy: boolean;
  readonly methodFailed: boolean;
  readonly onMethodChange: (product: ForecastMatrixProductView, methodCode: string) => void;
  readonly onAdjust: (product: ForecastMatrixProductView, cell: ForecastMatrixCellView) => void;
}) {
  const { t } = useTranslation();
  const [allHistory, setAllHistory] = useState(false);
  const historyAll = useMemo(() => data.months.filter((m) => m.isHistory), [data.months]);
  const horizon = useMemo(() => data.months.filter((m) => !m.isHistory), [data.months]);
  const history =
    allHistory || historyAll.length <= RECENT_HISTORY
      ? historyAll
      : historyAll.slice(historyAll.length - RECENT_HISTORY);
  const months = useMemo(() => [...history, ...horizon], [history, horizon]);
  const showToggle = historyAll.length > RECENT_HISTORY;
  if (data.products.length === 0 || months.length === 0) {
    return <p>{t('planning.noData')}</p>;
  }
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{t('planning.matrixHint')}</p>
        {showToggle ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setAllHistory((v) => !v);
            }}
          >
            {allHistory ? t('planning.showRecentHistory') : t('planning.showAllHistory')}
          </Button>
        ) : null}
      </div>
      <div className="sp-card max-h-[calc(100vh-16rem)] overflow-auto rounded-lg">
        <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-30">
            <tr>
              <th
                rowSpan={2}
                className="sticky start-0 z-40 min-w-[13rem] border-b border-e border-border bg-muted px-3 py-2 text-start align-bottom"
              >
                {t('planning.product')}
              </th>
              {history.length > 0 ? (
                <th
                  colSpan={history.length}
                  className="border-b border-s border-border bg-muted px-2 py-1 text-center text-xs font-semibold"
                >
                  {t('planning.actualGroup')}
                </th>
              ) : null}
              {horizon.length > 0 ? (
                <th
                  colSpan={horizon.length}
                  className="border-b border-s border-border bg-primary/15 px-2 py-1 text-center text-xs font-semibold text-primary"
                >
                  {t('planning.forecastGroup')}
                </th>
              ) : null}
            </tr>
            <tr>
              {months.map((month) => (
                <th
                  key={`${formatInteger(month.year)}-${formatInteger(month.month)}`}
                  className={`min-w-[4.75rem] border-b border-s border-border px-1 py-1.5 text-center ${
                    month.isHistory ? 'bg-muted' : 'bg-primary/10'
                  }`}
                >
                  <div className="text-[11px] font-semibold leading-4">
                    {t(`planning.month.${toLatinDigits(formatInteger(month.month))}`)}
                  </div>
                  <div className="num text-[10px] font-normal text-muted-foreground">
                    {formatInteger(month.year)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.products.map((product) => (
              <tr key={product.productId}>
                <th className="sticky start-0 z-10 border-b border-e border-border bg-card px-3 py-2 text-start align-top font-medium">
                  <div>{product.productName}</div>
                  <div dir="ltr" className="font-mono text-[11px] font-normal text-muted-foreground">
                    {product.productCode}
                  </div>
                  <div className="mt-2">
                    <ForecastMethodSelect
                      product={product}
                      disabled={!canRun}
                      busy={methodBusy}
                      failed={methodFailed}
                      onChange={(code) => {
                        onMethodChange(product, code);
                      }}
                    />
                  </div>
                  <ForecastBadges
                    abcClass={product.abcClass}
                    xyzClass={product.xyzClass}
                    dataTier={product.dataTier}
                    appliedMethod={product.appliedMethod}
                    insightCount={product.insightCount}
                  />
                  <div className="mt-1 text-[11px] font-normal text-muted-foreground">
                    {t('planning.accuracy')}:{' '}
                    <span className="num font-medium text-foreground">{pctDisplay(product.accuracyPct)}</span>
                  </div>
                </th>
                {months.map((month) => {
                  const cell = cellOf(product, month);
                  return (
                    <td
                      key={`${formatInteger(product.productId)}-${formatInteger(month.year)}-${formatInteger(month.month)}`}
                      className={`border-b border-s border-border p-0 ${
                        month.isHistory ? 'bg-muted/25' : 'bg-primary/[0.04]'
                      }`}
                    >
                      <ForecastCell
                        cell={cell}
                        isHistory={month.isHistory}
                        canAdjust={canAdjust && !month.isHistory}
                        onAdjust={(c) => {
                          onAdjust(product, c);
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function lastMonthWithActual(
  data: ForecastMatrixView,
): { readonly year: number; readonly month: number } | null {
  const history = data.months.filter((m) => m.isHistory);
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const month = history[i];
    if (month === undefined) continue;
    const hasActual = data.products.some((product) => {
      const cell = cellOf(product, month);
      return cell?.actualQty !== null && cell?.actualQty !== undefined && cell.actualQty !== '';
    });
    if (hasActual) return { year: month.year, month: month.month };
  }
  return null;
}
