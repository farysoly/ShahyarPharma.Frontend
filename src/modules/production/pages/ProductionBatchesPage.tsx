import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { FormField } from '@shahyar/form-fields';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useProductionBatches, type ProductionBatchSummaryView } from '../api';
import { useBatchGridColumns } from '../components/batches/batchGridColumns';

export function ProductionBatchesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'batchNumber' });
  const [search, setSearch] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const statusTerm = useDebouncedValue(statusCode.trim());
  const batches = useProductionBatches({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(statusTerm === '' ? {} : { statusCode: statusTerm }),
  });
  const columns = useBatchGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('production.batches.title')}</h1>
          <ProvenanceToggle />
        </div>
        {batches.isError && <Alert variant="destructive">{problemMessage(batches.error)}</Alert>}
        <DataGrid<ProductionBatchSummaryView>
          columns={columns}
          rows={batches.data?.items}
          total={batches.data?.total ?? 0}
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
          toolbar={
            <>
              <Input
                aria-label={t('app.search')}
                placeholder={t('production.batches.number')}
                className="w-56"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
              />
              <div className="w-40">
                <FormField id="prd-batch-status" label={t('production.batches.status')}>
                  <Input
                    className="font-mono"
                    dir="ltr"
                    value={statusCode}
                    onChange={(e) => {
                      setStatusCode(e.target.value);
                      resetPage();
                    }}
                  />
                </FormField>
              </div>
            </>
          }
        />
      </div>
    </ProvenanceProvider>
  );
}
