import { DataGrid } from '@shahyar/data-grid';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import type { GoodsReceiptLineView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { useGoodsReceiptLineGridColumns } from './goodsReceiptLineGridColumns';

export function GoodsReceiptLinesTable({ lines }: { readonly lines: readonly GoodsReceiptLineView[] }) {
  const { t } = useTranslation();
  const columns = useGoodsReceiptLineGridColumns(t, lines);
  return (
    <section className="grid min-w-0 gap-2">
      <h3 className="font-semibold">{t('receiving.grn.lines')}</h3>
      {lines.length === 0 ? (
        <EmptyState compact icon="receipt" text={t('receiving.grn.lines.empty')} />
      ) : (
        <div className="min-w-0 overflow-hidden">
          <DataGrid<GoodsReceiptLineView>
            columns={columns}
            rows={[...lines]}
            total={lines.length}
            query={staticGrid(lines.length)}
            onQueryChange={() => undefined}
            rowId={(r) => String(r.id)}
            loading={false}
          />
        </div>
      )}
    </section>
  );
}
