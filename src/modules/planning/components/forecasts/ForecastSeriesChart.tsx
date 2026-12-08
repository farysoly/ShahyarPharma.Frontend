import { formatInteger, toLatinDigits } from '@shahyar/lib';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { DemandSignalView, ForecastSeriesPointView, OpenOrderMonthView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyNumber, wholeQtyDisplay } from '../../qtyDisplay';

const W = 640;
const H = 180;
const PAD = { t: 12, r: 12, b: 8, l: 48 };

function monthIndex(year: number, month: number): number {
  return year * 12 + month;
}

function pointCaption(
  t: (key: string) => string,
  p: ForecastSeriesPointView,
  openQty: string | null,
): string {
  const month = `${t(`planning.month.${toLatinDigits(formatInteger(p.month))}`)} ${formatInteger(p.year)}`;
  const actual = p.isHistory ? wholeQtyDisplay(p.actualQty) : '—';
  const forecast = wholeQtyDisplay(p.adjustedQty ?? p.calculatedQty);
  const band =
    !p.isHistory && p.lowerQty !== null && p.upperQty !== null
      ? `${wholeQtyDisplay(p.lowerQty)}–${wholeQtyDisplay(p.upperQty)}`
      : '—';
  const parts = [
    month,
    `${t('planning.workbench.chartActual')}: ${actual}`,
    `${t('planning.workbench.chartForecast')}: ${forecast}`,
    `${t('planning.workbench.chartBand')}: ${band}`,
  ];
  if (openQty !== null) {
    parts.push(`${t('planning.workbench.chartOrder')}: ${wholeQtyDisplay(openQty)}`);
  }
  return parts.join('\n');
}

export function ForecastSeriesChart({
  series,
  signals,
  openOrders,
}: {
  readonly series: readonly ForecastSeriesPointView[];
  readonly signals: readonly DemandSignalView[];
  readonly openOrders: readonly OpenOrderMonthView[];
}) {
  const { t } = useTranslation();
  const points = useMemo(
    () => [...series].sort((a, b) => monthIndex(a.year, a.month) - monthIndex(b.year, b.month)),
    [series],
  );
  const values = points.flatMap((p) =>
    [p.actualQty, p.calculatedQty, p.adjustedQty, p.lowerQty, p.upperQty]
      .map(qtyNumber)
      .filter((n): n is number => n !== null),
  );
  const max = Math.max(1, ...values, ...openOrders.map((o) => qtyNumber(o.quantity) ?? 0));
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const xOf = (i: number) => PAD.l + (points.length <= 1 ? innerW / 2 : (i * innerW) / (points.length - 1));
  const yOf = (n: number) => PAD.t + innerH - (n / max) * innerH;
  const ticks = [0, max / 3, (2 * max) / 3, max];
  const line = (pick: (p: ForecastSeriesPointView) => number | null) =>
    points
      .map((p, i) => {
        const n = pick(p);
        return n === null ? null : `${xOf(i).toFixed(1)},${yOf(n).toFixed(1)}`;
      })
      .filter((v): v is string => v !== null)
      .join(' ');
  const band = points
    .map((p, i) => {
      const low = qtyNumber(p.lowerQty);
      const high = qtyNumber(p.upperQty);
      if (p.isHistory || low === null || high === null) return null;
      return { x: xOf(i), low: yOf(low), high: yOf(high) };
    })
    .filter((v): v is { x: number; low: number; high: number } => v !== null);
  const bandD =
    band.length === 0
      ? ''
      : `${band.map((b) => `${b.x.toFixed(1)},${b.high.toFixed(1)}`).join(' ')} ${[...band]
          .reverse()
          .map((b) => `${b.x.toFixed(1)},${b.low.toFixed(1)}`)
          .join(' ')}`;
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const lastPoint = points[points.length - 1];
  if (points.length === 0) return <p className="text-sm text-muted-foreground">{t('planning.noData')}</p>;
  const slotW = points.length <= 1 ? innerW : innerW / (points.length - 1);
  return (
    <div className="grid max-w-xl gap-2">
      <div dir="ltr">
        <svg viewBox="0 0 640 180" className="h-44 w-full" role="img">
          <title>{t('planning.workbench.title')}</title>
          {ticks.map((value, tickIndex) => (
            <g key={formatInteger(tickIndex)}>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={yOf(value)}
                y2={yOf(value)}
                className="stroke-border"
                strokeWidth="1"
              />
              <text
                x={PAD.l - 4}
                y={yOf(value) + 3}
                textAnchor="end"
                className="fill-muted-foreground"
                fontSize="10"
              >
                {formatInteger(Math.round(value))}
              </text>
            </g>
          ))}
          {bandD !== '' ? <polygon points={bandD} className="fill-primary/20" /> : null}
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-foreground"
            points={line((p) => (p.isHistory ? qtyNumber(p.actualQty) : null))}
          />
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-primary"
            points={line((p) => (p.isHistory ? null : qtyNumber(p.adjustedQty ?? p.calculatedQty)))}
          />
          {points.map((p, i) => {
            const active = signals.some(
              (s) =>
                monthIndex(s.fromYear, s.fromMonth) <= monthIndex(p.year, p.month) &&
                monthIndex(p.year, p.month) <= monthIndex(s.toYear, s.toMonth),
            );
            const open = openOrders.find((o) => o.year === p.year && o.month === p.month);
            return (
              <g key={`${formatInteger(p.year)}-${formatInteger(p.month)}`}>
                {p.isCensored ? (
                  <circle
                    cx={xOf(i)}
                    cy={yOf(qtyNumber(p.actualQty) ?? 0)}
                    r="4"
                    className="fill-destructive"
                  />
                ) : null}
                {active ? (
                  <line
                    x1={xOf(i)}
                    x2={xOf(i)}
                    y1={PAD.t}
                    y2={PAD.t + innerH}
                    className="stroke-amber-500"
                    strokeDasharray="3 3"
                  />
                ) : null}
                {open !== undefined ? (
                  <circle
                    cx={xOf(i)}
                    cy={yOf(qtyNumber(open.quantity) ?? 0)}
                    r="3.5"
                    className="fill-amber-600"
                  />
                ) : null}
                <rect
                  x={xOf(i) - slotW / 2}
                  y={PAD.t}
                  width={Math.max(8, slotW)}
                  height={innerH}
                  className="fill-transparent"
                >
                  <title>{pointCaption(t, p, open?.quantity ?? null)}</title>
                </rect>
              </g>
            );
          })}
        </svg>
        <div className="flex ps-12 text-[11px] text-muted-foreground">
          {points.map((p, i) => (
            <span
              key={`${formatInteger(p.year)}-${formatInteger(p.month)}`}
              className="min-w-0 flex-1 text-center"
            >
              {i % labelEvery === 0
                ? `${t(`planning.month.${toLatinDigits(formatInteger(p.month))}`)} ${formatInteger(p.year)}`
                : ''}
            </span>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t('planning.workbench.axisHint', { max: formatInteger(Math.round(max)) })}
      </p>
      <ul className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
        <li>{t('planning.workbench.chartActual')}</li>
        <li>{t('planning.workbench.chartForecast')}</li>
        <li>{t('planning.workbench.chartBand')}</li>
        <li>{t('planning.workbench.chartStockout')}</li>
        <li>{t('planning.workbench.chartOrder')}</li>
        <li>{t('planning.workbench.chartEvent')}</li>
      </ul>
      {points[0] !== undefined && lastPoint !== undefined ? (
        <p className="text-xs text-muted-foreground">
          {monthLabel(t, points[0].year, points[0].month)} — {monthLabel(t, lastPoint.year, lastPoint.month)}
        </p>
      ) : null}
    </div>
  );
}
