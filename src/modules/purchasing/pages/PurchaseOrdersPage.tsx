import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Input } from '@shahyar/ui';
import { useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
  const searchId = integerSearch(useSearch({ strict: false }), 'id');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [term, setTerm] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(searchId);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(term.trim());
  const rows = useOrders({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = usePurchaseOrderGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('purchasing.orders.title')}</h1>
          <div className="flex gap-2">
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
          </div>
        </div>
        {rows.isError && <Alert variant="destructive">{problemMessage(rows.error)}</Alert>}
        <DataGrid<PurchaseOrderSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={rows.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
          toolbar={
            <>
              <Input
                aria-label={t('app.search')}
                placeholder={t('app.search')}
                className="w-56"
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
              <Input
                aria-label={t('purchasing.orders.status')}
                placeholder={t('purchasing.orders.status')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
            </>
          }
        />
      </div>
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
