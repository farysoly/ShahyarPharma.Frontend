import { formatInteger } from '@shahyar/lib';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useNavigate } from '@tanstack/react-router';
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
import { useProductionBatches, type ProductionBatchSummaryView } from '../api';
import { useBatchGridColumns } from '../components/batches/batchGridColumns';

export function ProductionBatchesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'batchNumber' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const batches = useProductionBatches({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useBatchGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(batches, searchOn || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('production.batches.title')}
        actions={<ProvenanceToggle />}
        {...(batches.isError ? { error: batches.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'factory',
          title: t('production.batches.empty.title'),
          text: t('production.batches.empty.text'),
          cta: t('production.batches.empty.cta'),
          ctaTo: '/planning/planned-batches',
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
              id="prd-batch-status"
              entityType="Planning.PlannedBatch"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<ProductionBatchSummaryView>
          columns={columns}
          rows={batches.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.plannedBatchId)}
          loading={batches.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/production/batches/$batchId',
              params: { batchId: formatInteger(r.plannedBatchId) },
            });
          }}
        />
      </ListPage>
    </ProvenanceProvider>
  );
}
