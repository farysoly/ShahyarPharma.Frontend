import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { Alert } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOpeningBalances, type OpeningBalanceView } from '../../api';

export function OpeningBalanceList() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-postedAtUtc' });
  const list = useOpeningBalances({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = useMemo(
    () => [
      {
        field: 'id' as const,
        headerName: t('inventory.requests.number'),
        cellRenderer: (p: { data?: OpeningBalanceView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.id)}
            </span>
          ),
      },
      {
        field: 'postedAtUtc' as const,
        headerName: t('inventory.lot.txTime'),
        valueFormatter: (p: { data?: OpeningBalanceView | undefined }) =>
          p.data === undefined ? '' : formatJalaliDateTime(p.data.postedAtUtc),
      },
      { field: 'reason' as const, headerName: t('inventory.opening.reason') },
      {
        field: 'dataSourceCode' as const,
        headerName: t('inventory.opening.dataSource'),
        cellRenderer: (p: { data?: OpeningBalanceView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.dataSourceCode ?? ''}
            </span>
          ),
      },
    ],
    [t],
  );
  return (
    <section className="grid gap-2">
      <h2 className="font-semibold">{t('inventory.opening.posted')}</h2>
      {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
      <DataGrid<OpeningBalanceView>
        columns={columns}
        rows={list.data?.items}
        total={list.data?.total ?? 0}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={list.isFetching}
      />
    </section>
  );
}
