import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import {
  ITEM_TYPE_FG,
  ItemPicker,
  LocationPicker,
  LotPicker,
  usePickerItemsByIds,
} from '../../../shared/pickers';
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
  const selectedItems = usePickerItemsByIds(itemFilter === null ? [] : [itemFilter], itemFilter !== null);
  const isFgItem = selectedItems[0]?.data?.itemTypeCode === ITEM_TYPE_FG;
  const rows = useStockReport({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemFilter === null ? {} : { itemId: itemFilter }),
    ...(lotFilter === null ? {} : { lotId: lotFilter }),
    ...(locFilter === null ? {} : { locationId: locFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useStockGridColumns(t, rows.data?.items);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(
    rows,
    itemId !== '' || lotId !== '' || locationId !== '' || statusCode !== '',
  );
  const showFgHint = list.isEmpty || list.isFilteredEmpty || isFgItem;
  return (
    <>
      {showFgHint ? (
        <Alert>
          <Link to="/finished-goods/lots" className="underline">
            {t('inventory.stock.fgHint')}
          </Link>
        </Alert>
      ) : null}
      <ListPage
        title={t('inventory.stock.title')}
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
              `${toIdValue(r.lotId)}-${toIdValue(r.containerId ?? 0)}-${toIdValue(r.locationId ?? 0)}`
            }
            loading={useGridLoading(rows)}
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
    </>
  );
}
