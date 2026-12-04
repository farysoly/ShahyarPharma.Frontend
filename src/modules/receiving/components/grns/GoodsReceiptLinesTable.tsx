import { DataGrid } from '@shahyar/data-grid';
import { useTranslation } from 'react-i18next';

import type { GoodsReceiptLineView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { useGoodsReceiptLineGridColumns } from './goodsReceiptLineGridColumns';

export function GoodsReceiptLinesTable({ lines }: { readonly lines: readonly GoodsReceiptLineView[] }) {
  const { t } = useTranslation();
  const columns = useGoodsReceiptLineGridColumns(t);
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t('receiving.grn.lines')}</h3>
      <DataGrid<GoodsReceiptLineView>
        columns={columns}
        rows={[...lines]}
        total={lines.length}
        query={staticGrid(lines.length)}
        onQueryChange={() => undefined}
        rowId={(r) => String(r.id)}
        loading={false}
      />
    </section>
  );
}
