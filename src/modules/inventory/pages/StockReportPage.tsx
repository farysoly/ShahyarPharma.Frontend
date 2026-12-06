import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { ItemPicker, LocationPicker, LotPicker } from '../../../shared/pickers';
import { useStockReport, type StockReportRowView } from '../api';
import { MoveContainerDialog } from '../components/stock/MoveContainerDialog';
import { useStockGridColumns } from '../components/stock/stockGridColumns';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function StockReportPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'lotNumber' });
  const [itemId, setItemId] = useState('');
  const [lotId, setLotId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [moving, setMoving] = useState<StockReportRowView | null>(null);
  const itemFilter = parseIntegerText(itemId.trim());
  const lotFilter = parseIntegerText(lotId.trim());
  const locFilter = parseIntegerText(locationId.trim());
  const rows = useStockReport({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemFilter === null ? {} : { itemId: itemFilter }),
    ...(lotFilter === null ? {} : { lotId: lotFilter }),
    ...(locFilter === null ? {} : { locationId: locFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useStockGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(
    rows,
    itemId !== '' || lotId !== '' || locationId !== '' || statusCode !== '',
  );
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('inventory.stock.title')}
        actions={<ProvenanceToggle />}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setItemId('');
          setLotId('');
          setLocationId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'archive',
          title: t('inventory.stock.empty.title'),
          text: t('inventory.stock.empty.text'),
          cta: t('inventory.stock.empty.cta'),
          ctaTo: '/receiving/grns',
        }}
        filters={
          <FilterBar>
            <div className="w-32">
              <ItemPicker
                id="stock-item"
                label={t('inventory.stock.item')}
                value={itemId}
                onChange={(value) => {
                  setItemId(value);
                  bump();
                }}
              />
            </div>
            <div className="w-32">
              <LotPicker
                id="stock-lot"
                label={t('inventory.stock.lot')}
                itemId={itemId}
                value={lotId}
                onChange={(value) => {
                  setLotId(value);
                  bump();
                }}
              />
            </div>
            <div className="w-32">
              <LocationPicker
                id="stock-loc"
                label={t('inventory.stock.location')}
                value={locationId}
                onChange={(value) => {
                  setLocationId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="stock-status"
              entityType="Inventory.Lot"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <>
          <DataGrid<StockReportRowView>
            columns={columns}
            rows={rows.data?.items}
            total={list.total}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) =>
              `${formatInteger(r.lotId)}-${formatInteger(r.containerId ?? 0)}-${formatInteger(r.locationId ?? 0)}`
            }
            loading={rows.isFetching}
            onRowClicked={(r) => {
              setMoving(r);
            }}
          />
          <Can permission={INVENTORY_PERMISSIONS.stockMove}>
            <Button
              variant="outline"
              disabled={moving === null}
              onClick={() => {
                setMoving(moving);
              }}
            >
              {t('inventory.move.submit')}
            </Button>
          </Can>
        </>
      </ListPage>
      <Can permission={INVENTORY_PERMISSIONS.stockMove}>
        <MoveContainerDialog
          row={moving}
          onOpenChange={(open) => {
            if (!open) setMoving(null);
          }}
        />
      </Can>
    </ProvenanceProvider>
  );
}
