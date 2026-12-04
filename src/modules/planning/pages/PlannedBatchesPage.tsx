import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { IntegerField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
    ...(mpsVersionId === null ? {} : { mpsVersionId }),
  });
  const columns = usePlannedBatchGridColumns(t, () => {
    void batches.refetch();
  });
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.plannedBatches.title')}</h1>
          <ProvenanceToggle />
        </div>
        {batches.isError && <Alert variant="destructive">{problemMessage(batches.error)}</Alert>}
        <DataGrid<PlannedBatchListItemView>
          columns={columns}
          rows={batches.data?.items}
          total={batches.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={batches.isFetching}
          toolbar={
            <>
              <IntegerField
                id="pln-pb-mps"
                label={t('planning.filterMps')}
                value={mpsIdText}
                onChange={(v) => {
                  setMpsIdText(v);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
              <Input
                aria-label={t('planning.filterStatus')}
                placeholder={t('planning.filterStatus')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
            </>
          }
        />
      </div>
    </ProvenanceProvider>
  );
}
