import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { IntegerField } from '@shahyar/form-fields';
import { useDebouncedValue } from '@shahyar/hooks';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useLots, type LotSummaryView } from '../api';
import { useLotGridColumns } from '../components/lots/lotGridColumns';

export function LotsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const [search, setSearch] = useState('');
  const [itemId, setItemId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const itemFilter = parseIntegerText(itemId.trim());
  const lots = useLots({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(itemFilter === null ? {} : { itemId: itemFilter }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useLotGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.lots.title')}</h1>
          <ProvenanceToggle />
        </div>
        {lots.isError && <Alert variant="destructive">{problemMessage(lots.error)}</Alert>}
        <DataGrid<LotSummaryView>
          columns={columns}
          rows={lots.data?.items}
          total={lots.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={lots.isFetching}
          onRowClicked={(r) => {
            void navigate({ to: '/inventory/lots/$lotId', params: { lotId: String(r.id) } } as never);
          }}
          toolbar={
            <>
              <Input
                aria-label={t('app.search')}
                placeholder={t('app.search')}
                className="w-56"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
              />
              <div className="w-40">
                <IntegerField
                  id="lot-filter-item"
                  label={t('inventory.lots.item')}
                  value={itemId}
                  onChange={(v) => {
                    setItemId(v);
                    resetPage();
                  }}
                />
              </div>
              <Input
                aria-label={t('inventory.lots.status')}
                placeholder={t('inventory.lots.status')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  resetPage();
                }}
              />
            </>
          }
        />
      </div>
    </ProvenanceProvider>
  );
}
