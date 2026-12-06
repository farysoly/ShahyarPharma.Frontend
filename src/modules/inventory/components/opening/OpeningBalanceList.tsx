import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useListQueryState } from '../../../../shared/list';
import { useOpeningBalances, type OpeningBalanceView } from '../../api';

export function OpeningBalanceList() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-postedAtUtc' });
  const rows = useOpeningBalances({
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
  const list = useListQueryState(rows, false);
  return (
    <ListPage
      title={t('inventory.opening.posted')}
      {...(rows.isError ? { error: rows.error } : {})}
      isLoading={list.isLoading}
      isEmpty={list.isEmpty}
      isFilteredEmpty={list.isFilteredEmpty}
      onClearFilters={() => {
        setQuery((q) => ({ ...q, page: 1 }));
      }}
      empty={{
        icon: 'box',
        title: t('inventory.opening.empty.title'),
        text: t('inventory.opening.empty.text'),
      }}
    >
      <DataGrid<OpeningBalanceView>
        columns={columns}
        rows={rows.data?.items}
        total={list.total}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={rows.isFetching}
      />
    </ListPage>
  );
}
