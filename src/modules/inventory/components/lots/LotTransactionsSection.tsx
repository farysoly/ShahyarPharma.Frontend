import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useLotTransactions, type StockTransactionView } from '../../api';
import { useLotTransactionGridColumns } from './lotTransactionGridColumns';

export function LotTransactionsSection({ lotId }: { readonly lotId: number }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-occurredAtUtc' });
  const tx = useLotTransactions(lotId, {
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = useLotTransactionGridColumns(t);
  const gridLoading = useGridLoading(tx);
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t('inventory.lot.transactions')}</h3>
      {tx.isError && <Alert variant="destructive">{problemMessage(tx.error)}</Alert>}
      {!tx.isFetching && (tx.data?.items.length ?? 0) === 0 ? (
        <EmptyState compact icon="archive" text={t('inventory.lot.transactions.empty')} />
      ) : (
        <DataGrid<StockTransactionView>
          columns={columns}
          rows={tx.data?.items}
          total={tx.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={gridLoading}
        />
      )}
    </section>
  );
}
