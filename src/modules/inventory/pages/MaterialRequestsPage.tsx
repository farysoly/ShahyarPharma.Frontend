import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { PlannedBatchPicker } from '../../../shared/pickers';
import { useMaterialRequests, type MaterialRequestSummaryView } from '../api';
import { CreateMaterialRequestFromBatchDialog } from '../components/requests/CreateMaterialRequestFromBatchDialog';
import { useRequestGridColumns } from '../components/requests/requestGridColumns';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function MaterialRequestsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(INVENTORY_PERMISSIONS.requestManage);
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [batchId, setBatchId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const batchFilter = parseIntegerText(batchId.trim());
  const rows = useMaterialRequests({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(batchFilter === null ? {} : { plannedBatchId: batchFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useRequestGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, batchId !== '' || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('inventory.requests.title')}
        actions={
          <>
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
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setBatchId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'clipboard',
          title: t('inventory.requests.empty.title'),
          text: canCreate ? t('inventory.requests.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('inventory.requests.createFromBatch'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <div className="w-40">
              <PlannedBatchPicker
                id="mreq-batch-filter"
                label={t('inventory.requests.batch')}
                value={batchId}
                onChange={(value) => {
                  setBatchId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="mreq-status"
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
        <DataGrid<MaterialRequestSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/inventory/material-requests/$requestId',
              params: { requestId: String(r.id) },
            } as never);
          }}
        />
      </ListPage>
      <CreateMaterialRequestFromBatchDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
