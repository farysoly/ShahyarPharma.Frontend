import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMrpRuns, type MrpRunSummaryView } from '../api';
import { ExecuteMrpRunDialog } from '../components/runs/ExecuteMrpRunDialog';
import { useMrpRunGridColumns } from '../components/runs/mrpRunGridColumns';
import { MRP_PERMISSIONS } from '../permissions';

export function MrpRunsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-runAtUtc' });
  const [creating, setCreating] = useState(false);
  const runs = useMrpRuns({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const columns = useMrpRunGridColumns(t);
  const inventoryUnavailable = (runs.data?.items ?? []).some((row) => !row.inventoryAvailable);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('mrp.runs.title')}</h1>
          <div className="flex gap-2">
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
          </div>
        </div>
        {runs.isError && <Alert variant="destructive">{problemMessage(runs.error)}</Alert>}
        {inventoryUnavailable && <Alert variant="warning">{t('mrp.runs.inventoryUnavailable')}</Alert>}
        <DataGrid<MrpRunSummaryView>
          columns={columns}
          rows={runs.data?.items}
          total={runs.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={runs.isFetching}
          onRowClicked={(row) => {
            void navigate({ to: '/mrp/runs/$runId', params: { runId: String(row.id) } } as never);
          }}
        />
      </div>
      <ExecuteMrpRunDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
