import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { useProducts, type ProductSummaryView } from '../api';
import { ProductDetailsSheet } from '../components/products/ProductDetailsSheet';
import { useProductGridColumns } from '../components/products/productGridColumns';

export function ProductsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const urlSearch: unknown = useSearch({ strict: false });
  const initialSearch =
    typeof urlSearch === 'object' &&
    urlSearch !== null &&
    typeof Reflect.get(urlSearch, 'search') === 'string'
      ? String(Reflect.get(urlSearch, 'search'))
      : '';
  const { term, setTerm, search, isActive: searchOn } = useListSearch(initialSearch);
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const products = useProducts({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useProductGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(products, searchOn || active !== '');
  return (
    <>
      <ListPage
        title={t('masterData.products.title')}
        {...(products.isError ? { error: products.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'layers',
          title: t('masterData.products.empty.title'),
          text: t('masterData.products.empty.text'),
          cta: t('masterData.products.empty.cta'),
          ctaTo: '/master-data/items',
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
            <ActiveFilter
              id="md-products-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<ProductSummaryView>
          columns={columns}
          rows={products.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.itemId)}
          loading={useGridLoading(products)}
          onRowClicked={(r) => {
            setSelected(r.itemId);
          }}
        />
      </ListPage>
      <ProductDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
    </>
  );
}
