import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type {
  ForecastMatrixCellView,
  ForecastMatrixMonthView,
  ForecastMatrixProductView,
  ForecastMatrixView,
} from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';
import { ForecastCell } from './ForecastCell';
import { ForecastMethodSelect } from './ForecastMethodSelect';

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
  onAdjust,
}: {
  readonly data: ForecastMatrixView;
  readonly canRun: boolean;
  readonly canAdjust: boolean;
  readonly onAdjust: (product: ForecastMatrixProductView, cell: ForecastMatrixCellView) => void;
}) {
  const { t } = useTranslation();
  if (data.products.length === 0 || data.months.length === 0) {
    return <p>{t('planning.noData')}</p>;
  }
  return (
    <div className="overflow-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky start-0 border border-border bg-muted px-2 py-1 text-start">
              {t('planning.product')}
            </th>
            <th className="border border-border bg-muted px-2 py-1 text-start">{t('planning.method')}</th>
            <th className="border border-border bg-muted px-2 py-1 text-start">{t('planning.accuracy')}</th>
            {data.months.map((month) => (
              <th
                key={`${formatInteger(month.year)}-${formatInteger(month.month)}`}
                className={`border border-border px-2 py-1 text-start ${month.isHistory ? 'bg-muted/80' : 'bg-muted'}`}
              >
                {monthLabel(t, month.year, month.month)}
                {month.isHistory && (
                  <span className="ms-1 text-xs font-normal text-muted-foreground">
                    {t('planning.historyTag')}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.products.map((product) => (
            <tr key={product.productId}>
              <th className="sticky start-0 border border-border bg-background px-2 py-1 text-start font-medium">
                <span dir="ltr" className="font-mono">
                  {product.productCode}
                </span>
                <span className="ms-2">{product.productName}</span>
              </th>
              <td className="border border-border px-2 py-1">
                <ForecastMethodSelect product={product} disabled={!canRun} />
              </td>
              <td className="border border-border px-2 py-1">
                <span dir="ltr" className="font-mono">
                  {qtyDisplay(product.accuracyPct)}
                </span>
              </td>
              {data.months.map((month) => {
                const cell = cellOf(product, month);
                return (
                  <td
                    key={`${formatInteger(product.productId)}-${formatInteger(month.year)}-${formatInteger(month.month)}`}
                    className={`border border-border p-0 ${month.isHistory ? 'bg-muted/40' : ''}`}
                  >
                    {cell === null ? (
                      <span className="px-2 py-1">{qtyDisplay(null)}</span>
                    ) : (
                      <ForecastCell
                        cell={cell}
                        canAdjust={canAdjust && !cell.isHistory}
                        onAdjust={(c) => {
                          onAdjust(product, c);
                        }}
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
