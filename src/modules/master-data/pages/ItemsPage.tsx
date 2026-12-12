import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useItem, useItems, type ItemSummaryView } from '../api';
import { ItemDetailsSheet } from '../components/items/ItemDetailsSheet';
import { ItemFormDialog } from '../components/items/ItemFormDialog';
import { useItemGridColumns } from '../components/items/itemGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function ItemsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.itemManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [itemType, setItemType] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const editDetail = useItem(editingId);
  const items = useItems({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(itemType === '' ? {} : { itemTypeCode: itemType }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useItemGridColumns(t, (row) => {
    setEditingId(row.id);
  });
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(items, searchOn || itemType !== '' || active !== '');
  return (
    <>
      <ListPage
        title={t('masterData.items.title')}
        actions={
          <>
            <Can permission={MASTER_DATA_PERMISSIONS.itemManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.item.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(items.isError ? { error: items.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setItemType('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'tag',
          title: t('masterData.items.empty.title'),
          text: canCreate ? t('masterData.items.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.item.create'),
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
            <div className="w-40 shrink-0">
              <LookupSelect
                id="md-items-type"
                label={t('masterData.item.type')}
                typeCode="itemTypes"
                value={itemType}
                onChange={(value) => {
                  setItemType(value);
                  bump();
                }}
              />
            </div>
            <ActiveFilter
              id="md-items-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<ItemSummaryView>
          columns={columns}
          rows={items.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(items)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      {selected !== null ? (
        <ItemDetailsSheet
          id={selected}
          onClose={() => {
            setSelected(null);
          }}
        />
      ) : null}
      {creating ? <ItemFormDialog open onOpenChange={setCreating} item={null} /> : null}
      {editingId !== null && editDetail.data !== undefined ? (
        <ItemFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditingId(null);
          }}
          item={editDetail.data}
        />
      ) : null}
    </>
  );
}
