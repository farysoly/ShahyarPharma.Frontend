import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { PlannedBatchPicker } from '../../../shared/pickers';
import { Can } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMaterialRequests, type MaterialRequestSummaryView } from '../api';
import { CreateMaterialRequestFromBatchDialog } from '../components/requests/CreateMaterialRequestFromBatchDialog';
import { useRequestGridColumns } from '../components/requests/requestGridColumns';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function MaterialRequestsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [batchId, setBatchId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const batchFilter = parseIntegerText(batchId.trim());
  const requests = useMaterialRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(batchFilter === null ? {} : { plannedBatchId: batchFilter }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useRequestGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.requests.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={INVENTORY_PERMISSIONS.requestManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('inventory.requests.createFromBatch')}
              </Button>
            </Can>
          </div>
        </div>
        {requests.isError && <Alert variant="destructive">{problemMessage(requests.error)}</Alert>}
        <DataGrid<MaterialRequestSummaryView>
          columns={columns}
          rows={requests.data?.items}
          total={requests.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={requests.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/inventory/material-requests/$requestId',
              params: { requestId: String(r.id) },
            } as never);
          }}
          toolbar={
            <>
              <div className="w-40">
                <PlannedBatchPicker
                  id="mreq-batch-filter"
                  label={t('inventory.requests.batch')}
                  value={batchId}
                  onChange={(v) => {
                    setBatchId(v);
                    resetPage();
                  }}
                />
              </div>
              <Input
                aria-label={t('inventory.requests.status')}
                placeholder={t('inventory.requests.status')}
                className="w-40 font-mono"
                dir="ltr"
                value={statusCode}
                onChange={(e) => {
                  setStatusCode(e.target.value);
                  resetPage();
                }}
              />
            </>
          }
        />
      </div>
      <CreateMaterialRequestFromBatchDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
