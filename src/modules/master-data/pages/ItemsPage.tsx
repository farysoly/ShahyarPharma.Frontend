import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItems, type ItemSummaryView } from '../api';
import { ItemDetailsSheet } from '../components/items/ItemDetailsSheet';
import { ItemFormDialog } from '../components/items/ItemFormDialog';
import { useItemGridColumns } from '../components/items/itemGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function ItemsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const [search, setSearch] = useState('');
  const [itemType, setItemType] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const items = useItems({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(itemType === '' ? {} : { itemTypeCode: itemType }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useItemGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.items.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.itemManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.item.create')}
              </Button>
            </Can>
          </div>
        </div>
        {items.isError && <Alert variant="destructive">{problemMessage(items.error)}</Alert>}
        <DataGrid<ItemSummaryView>
          columns={columns}
          rows={items.data?.items}
          total={items.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={items.isFetching}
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
                <LookupSelect
                  id="md-items-type"
                  label={t('masterData.item.type')}
                  typeCode="itemTypes"
                  value={itemType}
                  onChange={(v) => {
                    setItemType(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-40">
                <SelectField
                  id="md-items-active"
                  label={t('masterData.status')}
                  placeholder={t('app.all')}
                  options={[
                    { value: 'true', label: t('app.active') },
                    { value: 'false', label: t('app.inactive') },
                  ]}
                  value={active}
                  onChange={(v) => {
                    setActive(v);
                    resetPage();
                  }}
                />
              </div>
            </>
          }
        />
      </div>
      <ItemDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <ItemFormDialog open={creating} onOpenChange={setCreating} item={null} />
    </ProvenanceProvider>
  );
}
