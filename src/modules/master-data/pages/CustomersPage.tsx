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
import { useCustomers, type CustomerView } from '../api';
import { CustomerDetailsSheet } from '../components/customers/CustomerDetailsSheet';
import { CustomerFormDialog } from '../components/customers/CustomerFormDialog';
import { useCustomerGridColumns } from '../components/customers/customerGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function CustomersPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.customerManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<CustomerView | null>(null);
  const customers = useCustomers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useCustomerGridColumns(t, setEditing);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(customers, searchOn || active !== '');
  return (
    <>
      <ListPage
        title={t('masterData.customers.title')}
        actions={
          <>
            <Can permission={MASTER_DATA_PERMISSIONS.customerManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.customer.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(customers.isError ? { error: customers.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'users',
          title: t('masterData.customers.empty.title'),
          text: canCreate ? t('masterData.customers.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.customer.create'),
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
              id="md-customers-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<CustomerView>
          columns={columns}
          rows={customers.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => toIdValue(r.id)}
          loading={useGridLoading(customers)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <CustomerDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <CustomerFormDialog open={creating} onOpenChange={setCreating} customer={null} />
      <CustomerFormDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        customer={editing}
      />
    </>
  );
}
