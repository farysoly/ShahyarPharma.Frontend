import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSearchSelectedId } from '../../../shared/ids';
import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useOrders, type PurchaseOrderSummaryView } from '../api';
import { PurchaseOrderDetailsSheet } from '../components/orders/PurchaseOrderDetailsSheet';
import { PurchaseOrderFormDialog } from '../components/orders/PurchaseOrderFormDialog';
import { usePurchaseOrderGridColumns } from '../components/orders/purchaseOrderGridColumns';
import { PURCHASE_ORDER_ENTITY, PURCHASING_PERMISSIONS } from '../permissions';

export function PurchaseOrdersPage() {
  const { t } = useTranslation();
  const canCreate = useCan(PURCHASING_PERMISSIONS.orderManage);
  const selectedId = useSearchSelectedId();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = useOrders({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = usePurchaseOrderGridColumns(t, rows.data?.items);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || statusCode !== '');
  return (
    <>
      <ListPage
        title={t('purchasing.orders.title')}
        actions={
          <>
            <Can permission={PURCHASING_PERMISSIONS.orderManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('purchasing.orders.create')}
              </CreateButton>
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
          icon: 'document',
          title: t('purchasing.orders.empty.title'),
          text: canCreate ? t('purchasing.orders.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('purchasing.orders.create'),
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
              id="po-status"
              entityType={PURCHASE_ORDER_ENTITY}
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<PurchaseOrderSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
          onRowClicked={(r) => {
            selectedId.setId(r.id);
          }}
        />
      </ListPage>
      <PurchaseOrderDetailsSheet
        id={selectedId.id}
        onClose={() => {
          selectedId.setId(null);
        }}
      />
      <PurchaseOrderFormDialog open={creating} onOpenChange={setCreating} order={null} />
    </>
  );
}
