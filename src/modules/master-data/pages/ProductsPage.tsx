import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useProducts, type ProductSummaryView } from '../api';
import { ProductDetailsSheet } from '../components/products/ProductDetailsSheet';
import { useProductGridColumns } from '../components/products/productGridColumns';

export function ProductsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const searchTerm = useDebouncedValue(search.trim());
  const products = useProducts({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useProductGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.products.title')}</h1>
          <ProvenanceToggle />
        </div>
        {products.isError && <Alert variant="destructive">{problemMessage(products.error)}</Alert>}
        <DataGrid<ProductSummaryView>
          columns={columns}
          rows={products.data?.items}
          total={products.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.itemId)}
          loading={products.isFetching}
          onRowClicked={(r) => {
            setSelected(r.itemId);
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
                <SelectField
                  id="md-products-active"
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
      <ProductDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
    </ProvenanceProvider>
  );
}
