import { DataGrid } from '@shahyar/data-grid';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import type { PurchaseRequisitionDetailView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { useRequisitionLineGridColumns } from './requisitionLineGridColumns';

export function RequisitionLinesView({
  requisition,
}: {
  readonly requisition: PurchaseRequisitionDetailView;
}) {
  const { t } = useTranslation();
  const columns = useRequisitionLineGridColumns(t, requisition.lines);
  const rows = requisition.lines;
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t('purchasing.requisition.lines')}</h3>
      {rows.length === 0 ? (
        <EmptyState compact icon="cart" text={t('purchasing.requisition.lines.empty')} />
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
