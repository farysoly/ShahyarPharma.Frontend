import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { ItemPicker, LocationPicker, LotPicker } from '../../../shared/pickers';
import { Can } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
  const stock = useStockReport({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemFilter === null ? {} : { itemId: itemFilter }),
    ...(lotFilter === null ? {} : { lotId: lotFilter }),
    ...(locFilter === null ? {} : { locationId: locFilter }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useStockGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.stock.title')}</h1>
          <ProvenanceToggle />
        </div>
        {stock.isError && <Alert variant="destructive">{problemMessage(stock.error)}</Alert>}
        <DataGrid<StockReportRowView>
          columns={columns}
          rows={stock.data?.items}
          total={stock.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) =>
            `${formatInteger(r.lotId)}-${formatInteger(r.containerId ?? 0)}-${formatInteger(r.locationId ?? 0)}`
          }
          loading={stock.isFetching}
          onRowClicked={(r) => {
            setMoving(r);
          }}
          toolbar={
            <>
              <div className="w-32">
                <ItemPicker
                  id="stock-item"
                  label={t('inventory.stock.item')}
                  value={itemId}
                  onChange={(v) => {
                    setItemId(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-32">
                <LotPicker
                  id="stock-lot"
                  label={t('inventory.stock.lot')}
                  itemId={itemId}
                  value={lotId}
                  onChange={(v) => {
                    setLotId(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-32">
                <LocationPicker
                  id="stock-loc"
                  label={t('inventory.stock.location')}
                  value={locationId}
                  onChange={(v) => {
                    setLocationId(v);
                    resetPage();
                  }}
                />
              </div>
              <Input
                aria-label={t('inventory.stock.status')}
                placeholder={t('inventory.stock.status')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  resetPage();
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
          }
        />
      </div>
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
