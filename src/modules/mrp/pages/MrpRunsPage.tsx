import { formatInteger } from '@shahyar/lib';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { useMrpRuns, type MrpRunSummaryView } from '../api';
import { ExecuteMrpRunDialog } from '../components/runs/ExecuteMrpRunDialog';
import { useMrpRunGridColumns } from '../components/runs/mrpRunGridColumns';
import { MRP_PERMISSIONS } from '../permissions';

export function MrpRunsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-runAtUtc' });
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const runs = useMrpRuns({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useMrpRunGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(runs, statusCode !== '');
  const inventoryUnavailable = (runs.data?.items ?? []).some((row) => !row.inventoryAvailable);
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('mrp.runs.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={MRP_PERMISSIONS.runExecute}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('mrp.runs.execute')}
              </Button>
            </Can>
          </>
        }
        {...(runs.isError ? { error: runs.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'chart',
          title: t('mrp.runs.empty.title'),
          text: t('mrp.runs.empty.text'),
          cta: t('mrp.runs.empty.cta'),
          ctaTo: '/planning/mps',
        }}
        filters={
          <FilterBar>
            <StatusFilter
              id="mrp-run-status"
              entityType="Mrp.MrpRun"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        {inventoryUnavailable ? <Alert variant="warning">{t('mrp.runs.inventoryUnavailable')}</Alert> : null}
        <DataGrid<MrpRunSummaryView>
          columns={columns}
          rows={runs.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={runs.isFetching}
          onRowClicked={(row) => {
            void navigate({ to: '/mrp/runs/$runId', params: { runId: formatInteger(row.id) } } as never);
          }}
        />
      </ListPage>
      <ExecuteMrpRunDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
