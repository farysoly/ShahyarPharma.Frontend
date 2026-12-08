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
import { unitLabel } from '../../unitLabel';

function cellOf(
  product: SalesHistoryMatrixProductView,
  month: SalesHistoryMatrixMonthView,
): SalesHistoryMatrixCellView | null {
  return product.cells.find((c) => c.year === month.year && c.month === month.month) ?? null;
}

function sourceBadge(
  shipment: string,
  imported: string,
  manual: string,
  cell: SalesHistoryMatrixCellView | null,
): string | null {
  if (cell === null) return null;
  if (cell.isReadOnly || cell.dataSourceCode === 'SHIPMENT') return shipment;
  if (cell.dataSourceCode === 'IMPORT') return imported;
  if (cell.quantity !== null && cell.quantity !== '') return manual;
  return null;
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
          {data.products.map((product) => {
            const unit = unitLabel(product.unitNameFa, product.unitCode);
            return (
              <tr key={product.productId}>
                <th className="sticky start-0 border border-border bg-background px-2 py-1 text-start font-medium">
                  <span dir="ltr" className="font-mono">
                    {product.productCode}
                  </span>
                  <span className="ms-2">{product.productName}</span>
                  {unit !== '' && (
                    <span className="ms-2 text-[11px] font-normal text-muted-foreground">{unit}</span>
                  )}
                </th>
                {data.months.map((month) => {
                  const cell = cellOf(product, month);
                  const badge = sourceBadge(
                    t('planning.source.shipment'),
                    t('planning.source.import'),
                    t('planning.source.manual'),
                    cell,
                  );
                  const readOnly = cell?.isReadOnly === true;
                  return (
                    <td
                      key={`${formatInteger(product.productId)}-${formatInteger(month.year)}-${formatInteger(month.month)}`}
                      className={`border border-border p-0 ${readOnly ? 'bg-muted/40' : ''} ${
                        cell?.hasConflict === true ? 'bg-amber-50 dark:bg-amber-950/20' : ''
                      }`}
                    >
                      <button
                        type="button"
                        className="w-full px-2 py-1 text-start hover:bg-muted/60"
                        onClick={() => {
                          onEditCell(product, month, cell);
                        }}
                      >
                        <span className="num">{qtyDisplay(cell?.quantity ?? null)}</span>
                        {badge !== null ? (
                          <span className="ms-1 text-[10px] text-muted-foreground">{badge}</span>
                        ) : null}
                        {cell?.isCensored === true ? (
                          <span className="ms-1 text-[10px] text-destructive">{t('planning.stockout')}</span>
                        ) : null}
                        {cell?.hasConflict === true ? (
                          <span className="ms-1 text-[10px] text-amber-700">{t('planning.conflict')}</span>
                        ) : null}
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
