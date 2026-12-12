import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useCan } from '@shahyar/gmp';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { integerFromSearch, toIdValue } from '../../../shared/ids';
import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { useFgLots, type FgLotView } from '../api';
import { FgLotDetailsSheet } from '../components/lots/FgLotDetailsSheet';
import { useFgLotGridColumns } from '../components/lots/fgLotGridColumns';
import { FG_LOT_ENTITY } from '../permissions';

export function FgLotsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canViewBatches = useCan(PRODUCTION_PERMISSIONS.batchView);
  const params: unknown = useParams({ strict: false });
  const urlSearch: unknown = useSearch({ strict: false });
  const selected = integerFromSearch(params, 'lotId') ?? integerFromSearch(urlSearch, 'id');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const lots = useFgLots({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useFgLotGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(lots, searchOn || statusCode !== '');
  return (
    <>
      <ListPage
        title={t('finishedGoods.lots.title')}
        {...(lots.isError ? { error: lots.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'package',
          title: t('finishedGoods.lots.empty.title'),
          text: canViewBatches ? t('finishedGoods.lots.empty.text') : t('list.empty.askAdmin'),
          ...(canViewBatches
            ? {
                cta: t('finishedGoods.lots.empty.cta'),
                ctaTo: '/production/batches',
              }
            : {}),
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
            <StatusFilter
              id="fg-lot-status"
              entityType={FG_LOT_ENTITY}
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<FgLotView>
          columns={columns}
          rows={lots.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(lots)}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/lots/$lotId',
              params: { lotId: toIdValue(r.id) },
            });
          }}
        />
      </ListPage>
      <FgLotDetailsSheet
        id={selected}
        onClose={() => {
          void navigate({ to: '/finished-goods/lots' });
        }}
      />
    </>
  );
}
