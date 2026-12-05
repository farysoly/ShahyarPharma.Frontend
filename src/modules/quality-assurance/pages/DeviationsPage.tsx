import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDeviations, type DeviationListItem } from '../api';
import { DeviationFormDialog } from '../components/deviations/DeviationFormDialog';
import { useDeviationGridColumns } from '../components/deviations/deviationGridColumns';
import { PendingIpqcPanel } from '../components/deviations/PendingIpqcPanel';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../permissions';

export function DeviationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'list' | 'pending'>('list');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const list = useDeviations({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useDeviationGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('qa.deviations.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('qa.deviations.create')}
              </Button>
            </Can>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant={tab === 'list' ? 'default' : 'outline'}
            onClick={() => {
              setTab('list');
            }}
          >
            {t('qa.deviations.listTab')}
          </Button>
          <Button
            variant={tab === 'pending' ? 'default' : 'outline'}
            onClick={() => {
              setTab('pending');
            }}
          >
            {t('qa.deviations.pendingTab')}
          </Button>
        </div>
        {tab === 'pending' ? (
          <PendingIpqcPanel />
        ) : (
          <>
            {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
            <DataGrid<DeviationListItem>
              columns={columns}
              rows={list.data?.items}
              total={list.data?.total ?? 0}
              query={query}
              onQueryChange={setQuery}
              rowId={(r) => String(r.id)}
              loading={list.isFetching}
              onRowClicked={(r) => {
                void navigate({
                  to: '/quality-assurance/deviations/$deviationId',
                  params: { deviationId: String(r.id) },
                });
              }}
              toolbar={
                <Input
                  aria-label={t('qa.deviations.status')}
                  placeholder={t('qa.deviations.status')}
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
          </>
        )}
      </div>
      <DeviationFormDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
