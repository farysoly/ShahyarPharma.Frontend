import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { PurchaseOrderPicker } from '../../../shared/pickers';
import { CreateButton } from '../../../shared/ui';
import { useGrns, type GoodsReceiptSummaryView } from '../api';
import { GoodsReceiptDetailsSheet } from '../components/grns/GoodsReceiptDetailsSheet';
import { GoodsReceiptFormDialog } from '../components/grns/GoodsReceiptFormDialog';
import { useGoodsReceiptGridColumns } from '../components/grns/goodsReceiptGridColumns';
import { GOODS_RECEIPT_ENTITY, RECEIVING_PERMISSIONS } from '../permissions';

function integerSearch(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  if (typeof raw === 'string') return parseIntegerText(raw);
  return typeof raw === 'number' ? raw : null;
}

export function GoodsReceiptsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(RECEIVING_PERMISSIONS.grnManage);
  const urlSearch: unknown = useSearch({ strict: false });
  const searchPo = integerSearch(urlSearch, 'purchaseOrderId');
  const openNew =
    canCreate && typeof urlSearch === 'object' && urlSearch !== null && Reflect.get(urlSearch, 'new') === '1';
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-receivedAtUtc' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [poId, setPoId] = useState(searchPo === null ? '' : toIdValue(searchPo));
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(openNew);
  const poFilter = parseIntegerText(poId.trim());
  const rows = useGrns({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(poFilter === null ? {} : { purchaseOrderId: poFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useGoodsReceiptGridColumns(t, rows.data?.items);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || poId !== '' || statusCode !== '');
  return (
    <>
      <ListPage
        title={t('receiving.grns.title')}
        actions={
          <>
            <Can permission={RECEIVING_PERMISSIONS.grnManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('receiving.grns.create')}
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
          setPoId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'receipt',
          title: t('receiving.grns.empty.title'),
          text: canCreate ? t('receiving.grns.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('receiving.grns.create'),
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
            <div className="w-40">
              <PurchaseOrderPicker
                id="grn-filter-po"
                label={t('receiving.grns.purchaseOrder')}
                value={poId}
                onChange={(value) => {
                  setPoId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="grn-status"
              entityType={GOODS_RECEIPT_ENTITY}
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<GoodsReceiptSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <GoodsReceiptDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <GoodsReceiptFormDialog open={creating} onOpenChange={setCreating} grn={null} purchaseOrderId={poId} />
    </>
  );
}
