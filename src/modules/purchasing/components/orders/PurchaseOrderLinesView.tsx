import { DataGrid } from '@shahyar/data-grid';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import type { PurchaseOrderDetailView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { usePurchaseOrderLineGridColumns } from './purchaseOrderLineGridColumns';

export function PurchaseOrderLinesView({ order }: { readonly order: PurchaseOrderDetailView }) {
  const { t } = useTranslation();
  const columns = usePurchaseOrderLineGridColumns(t, order.lines);
  const rows = order.lines;
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t('purchasing.order.lines')}</h3>
      {rows.length === 0 ? (
        <EmptyState compact icon="document" text={t('purchasing.order.lines.empty')} />
      ) : (
        <DataGrid
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={false}
        />
      )}
    </section>
  );
}
