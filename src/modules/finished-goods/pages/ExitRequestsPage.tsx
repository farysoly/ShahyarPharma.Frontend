import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { useExitRequests, type ExitRequestListItem } from '../api';
import { ExitRequestFormDialog } from '../components/exit/ExitRequestFormDialog';
import { useExitRequestGridColumns } from '../components/exit/exitGridColumns';
import { FINISHED_GOODS_PERMISSIONS } from '../permissions';

export function ExitRequestsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canCreate = useCan(FINISHED_GOODS_PERMISSIONS.exitManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = useExitRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useExitRequestGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('fg.exitRequests.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={FINISHED_GOODS_PERMISSIONS.exitManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('fg.exitRequests.create')}
              </Button>
            </Can>
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'arrowOut',
          title: t('fg.exitRequests.empty.title'),
          text: canCreate ? t('fg.exitRequests.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('fg.exitRequests.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <StatusFilter
              id="fg-exit-status"
              entityType="FinishedGoods.ExitRequest"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<ExitRequestListItem>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/exit-requests/$exitRequestId',
              params: { exitRequestId: formatInteger(r.id) },
            });
          }}
        />
      </ListPage>
      <ExitRequestFormDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
