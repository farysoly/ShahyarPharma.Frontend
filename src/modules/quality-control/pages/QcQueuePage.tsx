import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useQcQueue, type QcQueueItemView } from '../api';
import { useQcQueueGridColumns } from '../components/queue/qcQueueGridColumns';

export function QcQueuePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-createdAtUtc' });
  const queue = useQcQueue({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = useQcQueueGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('qc.queue.title')}</h1>
          <ProvenanceToggle />
        </div>
        {queue.isError && <Alert variant="destructive">{problemMessage(queue.error)}</Alert>}
        <DataGrid<QcQueueItemView>
          columns={columns}
          rows={queue.data?.items}
          total={queue.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.lotId)}
          loading={queue.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/quality-control/lots/$lotId',
              params: { lotId: String(r.lotId) },
            } as never);
          }}
        />
      </div>
    </ProvenanceProvider>
  );
}
