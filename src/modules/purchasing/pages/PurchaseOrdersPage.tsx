import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useSearch } from '@tanstack/react-router';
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
import { useOrders, type PurchaseOrderSummaryView } from '../api';
import { PurchaseOrderDetailsSheet } from '../components/orders/PurchaseOrderDetailsSheet';
import { PurchaseOrderFormDialog } from '../components/orders/PurchaseOrderFormDialog';
import { usePurchaseOrderGridColumns } from '../components/orders/purchaseOrderGridColumns';
import { PURCHASING_PERMISSIONS } from '../permissions';

function integerSearch(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  if (typeof raw === 'string') return parseIntegerText(raw);
  return typeof raw === 'number' ? raw : null;
}

export function PurchaseOrdersPage() {
  const { t } = useTranslation();
  const canCreate = useCan(PURCHASING_PERMISSIONS.orderManage);
  const searchId = integerSearch(useSearch({ strict: false }), 'id');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(searchId);
  const [creating, setCreating] = useState(false);
  const rows = useOrders({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = usePurchaseOrderGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('purchasing.orders.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={PURCHASING_PERMISSIONS.orderManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('purchasing.orders.create')}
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
              entityType="Purchasing.PurchaseOrder"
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
          loading={rows.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <PurchaseOrderDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <PurchaseOrderFormDialog open={creating} onOpenChange={setCreating} order={null} />
    </ProvenanceProvider>
  );
}
