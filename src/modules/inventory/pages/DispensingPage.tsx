import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert, Input, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';

import {
  useDispenseRecords,
  useMaterialRequest,
  useMaterialRequests,
  type MaterialRequestSummaryView,
} from '../api';
import { DispenseAllocationsPanel } from '../components/dispense/DispenseAllocationsPanel';
import { IssueNotePrintButton } from '../components/requests/IssueNotePrintButton';
import { useRequestGridColumns } from '../components/requests/requestGridColumns';

export function DispensingPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const requests = useMaterialRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const detail = useMaterialRequest(selectedId);
  const records = useDispenseRecords({
    ...(selectedId === null ? {} : { materialRequestId: selectedId }),
    page: 1,
    pageSize: 100,
  });
  const columns = useRequestGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.dispense.title')}</h1>
          <ProvenanceToggle />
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
            setSelectedId(r.id);
          }}
          toolbar={
            <Input
              aria-label={t('inventory.requests.status')}
              placeholder={t('inventory.requests.status')}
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
        {selectedId !== null && detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {records.isError && <Alert variant="destructive">{problemMessage(records.error)}</Alert>}
        {detail.data !== undefined && (
          <div className="grid gap-3">
            <Link
              to="/inventory/material-requests/$requestId"
              params={{ requestId: String(detail.data.id) }}
              className="w-fit underline"
            >
              {t('inventory.requests.openAllocation')}
            </Link>
            {detail.data.issueNoteId !== null && (
              <IssueNotePrintButton issueNoteId={detail.data.issueNoteId} />
            )}
            <DispenseAllocationsPanel request={detail.data} records={records.data?.items ?? []} />
          </div>
        )}
      </div>
    </ProvenanceProvider>
  );
}
