import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { MpsLineView, MpsProductView, MpsVersionDetailView, PlanningMonthView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';
import { MpsCell } from './MpsCell';

function cellOf(product: MpsProductView, month: PlanningMonthView): MpsLineView | null {
  return product.cells.find((c) => c.year === month.year && c.month === month.month) ?? null;
}

export function MpsMatrix({ mps }: { readonly mps: MpsVersionDetailView }) {
  const { t } = useTranslation();
  if (mps.products.length === 0 || mps.months.length === 0) {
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
            {mps.months.map((month) => (
              <th
                key={`${formatInteger(month.year)}-${formatInteger(month.month)}`}
                className="border border-border bg-muted px-2 py-1 text-start"
              >
                {monthLabel(t, month.year, month.month)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mps.products.map((product) => (
            <tr key={product.productId}>
              <th className="sticky start-0 border border-border bg-background px-2 py-1 text-start font-medium">
                <span dir="ltr" className="font-mono">
                  {product.productCode}
                </span>
                <span className="ms-2">{product.productName}</span>
                {!product.hasApprovedBom && (
                  <p className="mt-1 text-xs font-normal text-destructive">
                    {t('planning.incompleteMasterData')}
                  </p>
                )}
              </th>
              {mps.months.map((month) => {
                const cell = cellOf(product, month);
                return (
                  <td
                    key={`${formatInteger(product.productId)}-${formatInteger(month.year)}-${formatInteger(month.month)}`}
                    className="border border-border p-0"
                  >
                    {cell === null ? (
                      <span className="px-2 py-1">{qtyDisplay(null)}</span>
                    ) : (
                      <MpsCell cell={cell} />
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
