import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { parseIntegerText } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { MpsPicker } from '../../../shared/pickers';
import { usePlannedBatches, type PlannedBatchListItemView } from '../api';
import { usePlannedBatchGridColumns } from '../components/batches/plannedBatchGridColumns';

export function PlannedBatchesPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'plannedMonth' });
  const [statusCode, setStatusCode] = useState('');
  const [mpsIdText, setMpsIdText] = useState('');
  const mpsVersionId = parseIntegerText(mpsIdText);
  const batches = usePlannedBatches({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
    ...(mpsVersionId === null ? {} : { mpsVersionId }),
  });
  const columns = usePlannedBatchGridColumns(t, () => {
    void batches.refetch();
  });
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(batches, statusCode !== '' || mpsIdText !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('planning.plannedBatches.title')}
        actions={<ProvenanceToggle />}
        {...(batches.isError ? { error: batches.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          setMpsIdText('');
          bump();
        }}
        empty={{
          icon: 'factory',
          title: t('planning.plannedBatches.empty.title'),
          text: t('planning.plannedBatches.empty.text'),
          cta: t('planning.plannedBatches.empty.cta'),
          ctaTo: '/planning/mps',
        }}
        filters={
          <FilterBar>
            <MpsPicker
              id="pln-pb-mps"
              label={t('planning.filterMps')}
              value={mpsIdText}
              onChange={(v) => {
                setMpsIdText(v);
                bump();
              }}
            />
            <StatusFilter
              id="pln-pb-status"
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
        <DataGrid<PlannedBatchListItemView>
          columns={columns}
          rows={batches.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={batches.isFetching}
        />
      </ListPage>
    </ProvenanceProvider>
  );
}
