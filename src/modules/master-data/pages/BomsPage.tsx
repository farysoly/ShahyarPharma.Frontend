import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import {
  FilterBar,
  ListPage,
  SearchField,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useBom, useBoms, type BomSummaryView } from '../api';
import { BomFormDialog } from '../components/boms/BomFormDialog';
import { useBomGridColumns } from '../components/boms/bomGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function BomsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.bomManage);
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const editDetail = useBom(editingId);
  const boms = useBoms({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
  });
  const columns = useBomGridColumns(t, (row) => {
    setEditingId(row.id);
  });
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(boms, searchOn);
  return (
    <>
      <ListPage
        title={t('masterData.boms.title')}
        actions={
          <>
            <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.bom.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(boms.isError ? { error: boms.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          bump();
        }}
        empty={{
          icon: 'grid',
          title: t('masterData.boms.empty.title'),
          text: canCreate ? t('masterData.boms.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.bom.create'),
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
          </FilterBar>
        }
      >
        <DataGrid<BomSummaryView>
          columns={columns}
          rows={boms.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(boms)}
          onRowClicked={(b) => {
            void navigate({ to: '/master-data/boms/$bomId', params: { bomId: toIdValue(b.id) } });
          }}
        />
      </ListPage>
      <BomFormDialog open={creating} onOpenChange={setCreating} bom={null} />
      <BomFormDialog
        open={editingId !== null && editDetail.data !== undefined}
        onOpenChange={(open) => {
          if (!open) setEditingId(null);
        }}
        bom={editDetail.data ?? null}
      />
    </>
  );
}
