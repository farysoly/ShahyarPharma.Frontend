import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert, Spinner } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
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
  const rows = useMaterialRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const detail = useMaterialRequest(selectedId);
  const records = useDispenseRecords({
    ...(selectedId === null ? {} : { materialRequestId: selectedId }),
    page: 1,
    pageSize: 100,
  });
  const columns = useRequestGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('inventory.dispense.title')}
        actions={<ProvenanceToggle />}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'drop',
          title: t('inventory.dispense.empty.title'),
          text: t('inventory.dispense.empty.text'),
          cta: t('inventory.dispense.empty.cta'),
          ctaTo: '/inventory/material-requests',
        }}
        filters={
          <FilterBar>
            <StatusFilter
              id="disp-status"
              entityType="Inventory.MaterialRequest"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <>
          <DataGrid<MaterialRequestSummaryView>
            columns={columns}
            rows={rows.data?.items}
            total={list.total}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) => String(r.id)}
            loading={rows.isFetching}
            onRowClicked={(r) => {
              setSelectedId(r.id);
            }}
          />
          {selectedId !== null && detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {records.isError && <Alert variant="destructive">{problemMessage(records.error)}</Alert>}
          {detail.data !== undefined && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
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
        </>
      </ListPage>
    </ProvenanceProvider>
  );
}
