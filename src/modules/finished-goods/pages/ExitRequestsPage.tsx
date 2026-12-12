import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useExitRequests, type ExitRequestListItem } from '../api';
import { ExitRequestFormDialog } from '../components/exit/ExitRequestFormDialog';
import { useExitRequestGridColumns } from '../components/exit/exitGridColumns';
import { EXIT_REQUEST_ENTITY, FINISHED_GOODS_PERMISSIONS } from '../permissions';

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
    <>
      <ListPage
        title={t('fg.exitRequests.title')}
        actions={
          <>
            <Can permission={FINISHED_GOODS_PERMISSIONS.exitManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('fg.exitRequests.create')}
              </CreateButton>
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
              entityType={EXIT_REQUEST_ENTITY}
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
          loading={useGridLoading(rows)}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/exit-requests/$exitRequestId',
              params: { exitRequestId: toIdValue(r.id) },
            });
          }}
        />
      </ListPage>
      <ExitRequestFormDialog open={creating} onOpenChange={setCreating} onCreated={bump} />
    </>
  );
}
