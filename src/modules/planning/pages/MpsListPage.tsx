import { formatInteger } from '@shahyar/lib';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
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
import { useMpsList, type MpsVersionListItemView } from '../api';
import { CreateMpsDialog } from '../components/mps/CreateMpsDialog';
import { useMpsListGridColumns } from '../components/mps/mpsListGridColumns';
import { PLANNING_PERMISSIONS } from '../permissions';

export function MpsListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canCreate = useCan(PLANNING_PERMISSIONS.mpsManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = useMpsList({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useMpsListGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('planning.mps.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={PLANNING_PERMISSIONS.mpsManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('planning.createMps')}
              </Button>
            </Can>
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'calendar',
          title: t('planning.mps.empty.title'),
          text: canCreate ? t('planning.mps.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('planning.createMps'),
                onCta: () => {
                  setCreating(true);
                },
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
              id="pln-mps-status"
              entityType="Planning.MpsVersion"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<MpsVersionListItemView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(row) => {
            void navigate({ to: '/planning/mps/$mpsId', params: { mpsId: formatInteger(row.id) } });
          }}
        />
      </ListPage>
      <CreateMpsDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
