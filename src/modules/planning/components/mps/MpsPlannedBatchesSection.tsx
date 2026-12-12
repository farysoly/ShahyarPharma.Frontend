import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useMpsPlannedBatches, type PlannedBatchListItemView } from '../../api';
import { usePlannedBatchGridColumns } from '../batches/plannedBatchGridColumns';

export function MpsPlannedBatchesSection({ mpsId }: { readonly mpsId: number }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'plannedMonth' });
  const batches = useMpsPlannedBatches(mpsId, {
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = usePlannedBatchGridColumns(t, () => {
    void batches.refetch();
  });
  const gridLoading = useGridLoading(batches);
  return (
    <section className="grid gap-2">
      <h2 className="text-lg font-semibold">{t('planning.plannedBatches.title')}</h2>
      {batches.isError && <Alert variant="destructive">{problemMessage(batches.error)}</Alert>}
      {!batches.isFetching && (batches.data?.items.length ?? 0) === 0 ? (
        <EmptyState compact icon="factory" text={t('planning.mps.plannedBatches.empty')} />
      ) : (
        <DataGrid<PlannedBatchListItemView>
          columns={columns}
          rows={batches.data?.items}
          total={batches.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={gridLoading}
        />
      )}
    </section>
  );
}
