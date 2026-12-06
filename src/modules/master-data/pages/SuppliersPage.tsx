import { formatInteger } from '@shahyar/lib';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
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
  const suppliers = useSuppliers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useSupplierGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(suppliers, searchOn || active !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('masterData.suppliers.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.supplierManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.supplier.create')}
              </Button>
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
          rowId={(r) => formatInteger(r.id)}
          loading={suppliers.isFetching}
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
    </ProvenanceProvider>
  );
}
