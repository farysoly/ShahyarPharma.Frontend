import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useCan } from '@shahyar/gmp';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useListQueryState } from '../../../shared/list';
import { INVENTORY_PERMISSIONS } from '../../inventory';
import { useQcQueue, type QcQueueItemView } from '../api';
import { useQcQueueGridColumns } from '../components/queue/qcQueueGridColumns';

export function QcQueuePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canViewLots = useCan(INVENTORY_PERMISSIONS.lotView);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-createdAtUtc' });
  const queue = useQcQueue({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = useQcQueueGridColumns(t);
  const list = useListQueryState(queue, false);
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('qc.queue.title')}
        actions={<ProvenanceToggle />}
        {...(queue.isError ? { error: queue.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'flask',
          title: t('qc.queue.empty.title'),
          text: canViewLots ? t('qc.queue.empty.text') : t('list.empty.askAdmin'),
          ...(canViewLots
            ? {
                cta: t('qc.queue.empty.cta'),
                ctaTo: '/inventory/lots',
              }
            : {}),
        }}
      >
        <DataGrid<QcQueueItemView>
          columns={columns}
          rows={queue.data?.items}
          total={list.total}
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
      </ListPage>
    </ProvenanceProvider>
  );
}
