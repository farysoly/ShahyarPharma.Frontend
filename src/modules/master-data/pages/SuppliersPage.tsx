import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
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
import { useSuppliers, type SupplierView } from '../api';
import { SupplierDetailsSheet } from '../components/suppliers/SupplierDetailsSheet';
import { SupplierFormDialog } from '../components/suppliers/SupplierFormDialog';
import { useSupplierGridColumns } from '../components/suppliers/supplierGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function SuppliersPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.supplierManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SupplierView | null>(null);
  const suppliers = useSuppliers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useSupplierGridColumns(t, setEditing);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(suppliers, searchOn || active !== '');
  return (
    <>
      <ListPage
        title={t('masterData.suppliers.title')}
        actions={
          <>
            <Can permission={MASTER_DATA_PERMISSIONS.supplierManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.supplier.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(suppliers.isError ? { error: suppliers.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'building',
          title: t('masterData.suppliers.empty.title'),
          text: canCreate ? t('masterData.suppliers.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.supplier.create'),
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
            <ActiveFilter
              id="md-suppliers-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<SupplierView>
          columns={columns}
          rows={suppliers.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => toIdValue(r.id)}
          loading={useGridLoading(suppliers)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <SupplierDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <SupplierFormDialog open={creating} onOpenChange={setCreating} supplier={null} />
      <SupplierFormDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        supplier={editing}
      />
    </>
  );
}
