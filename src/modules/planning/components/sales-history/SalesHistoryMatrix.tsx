import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type {
  SalesHistoryMatrixCellView,
  SalesHistoryMatrixMonthView,
  SalesHistoryMatrixProductView,
  SalesHistoryMatrixView,
} from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';

function cellOf(
  product: SalesHistoryMatrixProductView,
  month: SalesHistoryMatrixMonthView,
): SalesHistoryMatrixCellView | null {
  return product.cells.find((c) => c.year === month.year && c.month === month.month) ?? null;
}

export function SalesHistoryMatrix({
  data,
  onEditCell,
}: {
  readonly data: SalesHistoryMatrixView;
  readonly onEditCell: (
    product: SalesHistoryMatrixProductView,
    month: SalesHistoryMatrixMonthView,
    cell: SalesHistoryMatrixCellView | null,
  ) => void;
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
            {data.months.map((month) => (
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
          {data.products.map((product) => (
            <tr key={product.productId}>
              <th className="sticky start-0 border border-border bg-background px-2 py-1 text-start font-medium">
                <span dir="ltr" className="font-mono">
                  {product.productCode}
                </span>
                <span className="ms-2">{product.productName}</span>
              </th>
              {data.months.map((month) => {
                const cell = cellOf(product, month);
                const qty = cell?.quantity ?? null;
                return (
                  <td
                    key={`${formatInteger(product.productId)}-${formatInteger(month.year)}-${formatInteger(month.month)}`}
                    className="border border-border p-0"
                  >
                    <button
                      type="button"
                      className="w-full px-2 py-1 text-start hover:bg-muted/60"
                      onClick={() => {
                        onEditCell(product, month, cell);
                      }}
                    >
                      <span dir="ltr" className="font-mono">
                        {qtyDisplay(qty)}
                      </span>
                    </button>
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
