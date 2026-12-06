import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { PurchaseOrderPicker } from '../../../shared/pickers';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGrns, type GoodsReceiptSummaryView } from '../api';
import { GoodsReceiptDetailsSheet } from '../components/grns/GoodsReceiptDetailsSheet';
import { GoodsReceiptFormDialog } from '../components/grns/GoodsReceiptFormDialog';
import { useGoodsReceiptGridColumns } from '../components/grns/goodsReceiptGridColumns';
import { RECEIVING_PERMISSIONS } from '../permissions';

export function GoodsReceiptsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-receivedAtUtc' });
  const [search, setSearch] = useState('');
  const [poId, setPoId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const poFilter = parseIntegerText(poId.trim());
  const grns = useGrns({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(poFilter === null ? {} : { purchaseOrderId: poFilter }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useGoodsReceiptGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('receiving.grns.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={RECEIVING_PERMISSIONS.grnManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('receiving.grns.create')}
              </Button>
            </Can>
          </div>
        </div>
        {grns.isError && <Alert variant="destructive">{problemMessage(grns.error)}</Alert>}
        <DataGrid<GoodsReceiptSummaryView>
          columns={columns}
          rows={grns.data?.items}
          total={grns.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={grns.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
          toolbar={
            <>
              <Input
                aria-label={t('app.search')}
                placeholder={t('app.search')}
                className="w-56"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
              />
              <div className="w-40">
                <PurchaseOrderPicker
                  id="grn-filter-po"
                  label={t('receiving.grns.purchaseOrder')}
                  value={poId}
                  onChange={(v) => {
                    setPoId(v);
                    resetPage();
                  }}
                />
              </div>
              <Input
                aria-label={t('receiving.grns.status')}
                placeholder={t('receiving.grns.status')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  resetPage();
                }}
              />
            </>
          }
        />
      </div>
      <GoodsReceiptDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <GoodsReceiptFormDialog open={creating} onOpenChange={setCreating} grn={null} />
    </ProvenanceProvider>
  );
}
