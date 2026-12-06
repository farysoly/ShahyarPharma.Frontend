import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { parseIntegerText } from '@shahyar/lib';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { ItemPicker } from '../../../shared/pickers';
import { useLots, type LotSummaryView } from '../api';
import { useLotGridColumns } from '../components/lots/lotGridColumns';

export function LotsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [itemId, setItemId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const itemFilter = parseIntegerText(itemId.trim());
  const rows = useLots({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(itemFilter === null ? {} : { itemId: itemFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useLotGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || itemId !== '' || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('inventory.lots.title')}
        actions={<ProvenanceToggle />}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setItemId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'cube',
          title: t('inventory.lots.empty.title'),
          text: t('inventory.lots.empty.text'),
          cta: t('inventory.lots.empty.cta'),
          ctaTo: '/receiving/grns',
        }}
        filters={
          <FilterBar>
            <SearchField
              value={term}
              onChange={(value) => {
                setTerm(value);
                bump();
              }}
            />
            <div className="w-40">
              <ItemPicker
                id="lot-filter-item"
                label={t('inventory.lots.item')}
                value={itemId}
                onChange={(value) => {
                  setItemId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="lot-status"
              entityType="Inventory.Lot"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<LotSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            void navigate({ to: '/inventory/lots/$lotId', params: { lotId: String(r.id) } } as never);
          }}
        />
      </ListPage>
    </ProvenanceProvider>
  );
}
