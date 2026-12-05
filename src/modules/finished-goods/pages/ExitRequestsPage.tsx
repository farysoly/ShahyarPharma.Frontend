import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExitRequests, type ExitRequestListItem } from '../api';
import { ExitRequestFormDialog } from '../components/exit/ExitRequestFormDialog';
import { useExitRequestGridColumns } from '../components/exit/exitGridColumns';
import { FINISHED_GOODS_PERMISSIONS } from '../permissions';

export function ExitRequestsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const list = useExitRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useExitRequestGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('fg.exitRequests.title')}</h1>
          <div className="flex gap-2">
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
          </div>
        </div>
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <DataGrid<ExitRequestListItem>
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={list.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/exit-requests/$exitRequestId',
              params: { exitRequestId: formatInteger(r.id) },
            });
          }}
          toolbar={
            <Input
              aria-label={t('fg.exitRequests.status')}
              placeholder={t('fg.exitRequests.status')}
              className="w-40 font-mono"
              dir="ltr"
              value={statusCode}
              onChange={(e) => {
                setStatusCode(e.target.value);
                setQuery((q) => ({ ...q, page: 1 }));
              }}
            />
          }
        />
      </div>
      <ExitRequestFormDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
