import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useFgLots, type FgLotView } from '../api';
import { FgLotDetailsSheet } from '../components/lots/FgLotDetailsSheet';
import { useFgLotGridColumns } from '../components/lots/fgLotGridColumns';

export function FgLotsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const searchTerm = useDebouncedValue(search.trim());
  const lots = useFgLots({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
  });
  const columns = useFgLotGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('finishedGoods.lots.title')}</h1>
          <ProvenanceToggle />
        </div>
        {lots.isError && <Alert variant="destructive">{problemMessage(lots.error)}</Alert>}
        <DataGrid<FgLotView>
          columns={columns}
          rows={lots.data?.items}
          total={lots.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={lots.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
          toolbar={
            <Input
              aria-label={t('app.search')}
              placeholder={t('finishedGoods.lots.number')}
              className="w-56"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setQuery((q) => ({ ...q, page: 1 }));
              }}
            />
          }
        />
      </div>
      <FgLotDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
    </ProvenanceProvider>
  );
}
