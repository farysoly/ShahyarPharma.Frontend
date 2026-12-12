import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';
import { Link, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import { queryIsLoading, useEntityStatusSet } from '../../../shared/pickers';
import {
  useDispenseRecords,
  useMaterialRequest,
  useMaterialRequests,
  type MaterialRequestSummaryView,
} from '../api';
import { DispenseAllocationsPanel } from '../components/dispense/DispenseAllocationsPanel';
import { IssueNotePrintButton } from '../components/requests/IssueNotePrintButton';
import { useRequestGridColumns } from '../components/requests/requestGridColumns';
import { MATERIAL_REQUEST_ENTITY } from '../permissions';

function integerSearch(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  if (typeof raw === 'string') return parseIntegerText(raw);
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
}

export function DispensingPage() {
  const { t } = useTranslation();
  const searchId = integerSearch(useSearch({ strict: false }), 'id');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(searchId);
  const rows = useMaterialRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const detail = useMaterialRequest(selectedId);
  const records = useDispenseRecords(
    {
      ...(selectedId === null ? {} : { materialRequestId: selectedId }),
      page: 1,
      pageSize: 100,
    },
    selectedId !== null,
  );
  const columns = useRequestGridColumns(t, rows.data?.items);
  const { statuses } = useEntityStatusSet(MATERIAL_REQUEST_ENTITY);
  const selected = detail.data;
  const selectedStatus =
    selected === undefined ? undefined : statuses.find((row) => row.code === selected.statusCode);
  const weighingBlocked = selectedStatus?.isInitial === true;
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <>
      <ListPage
        title={t('inventory.dispense.title')}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={queryIsLoading(rows)}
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
            loading={useGridLoading(rows)}
            onRowClicked={(r) => {
              setSelectedId(r.id);
            }}
          />
          {queryIsLoading(detail) && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {records.isError && <Alert variant="destructive">{problemMessage(records.error)}</Alert>}
          {detail.data !== undefined && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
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
              {weighingBlocked ? (
                <Alert variant="warning">
                  {t('inventory.dispense.requestNotAllocated')}{' '}
                  <Link
                    to="/inventory/material-requests/$requestId"
                    params={{ requestId: String(detail.data.id) }}
                    className="w-fit underline"
                  >
                    {t('inventory.requests.openAllocation')}
                  </Link>
                </Alert>
              ) : null}
              <DispenseAllocationsPanel
                request={detail.data}
                records={records.data?.items ?? []}
                weighingEnabled={!weighingBlocked}
              />
            </div>
          )}
        </>
      </ListPage>
    </>
  );
}
