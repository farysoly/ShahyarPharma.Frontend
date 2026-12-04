import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePlanningParameters, type PlanningParameterItemView } from '../api';
import { PlanningParameterDialog } from '../components/parameters/PlanningParameterDialog';
import { useParameterGridColumns } from '../components/parameters/parameterGridColumns';
import { PLANNING_PERMISSIONS } from '../permissions';

export function PlanningParametersPage() {
  const { t } = useTranslation();
  const canEdit = useCan(PLANNING_PERMISSIONS.parameterManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, sort: 'parameterCode' });
  const [selected, setSelected] = useState<PlanningParameterItemView | null>(null);
  const [open, setOpen] = useState(false);
  const parameters = usePlanningParameters();
  const items = useMemo(() => parameters.data?.items ?? [], [parameters.data?.items]);
  const pageItems = useMemo(() => {
    const start = (query.page - 1) * query.pageSize;
    return items.slice(start, start + query.pageSize);
  }, [items, query.page, query.pageSize]);
  const columns = useParameterGridColumns(
    t,
    (row) => {
      setSelected(row);
      setOpen(true);
    },
    canEdit,
  );
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.parameters.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={PLANNING_PERMISSIONS.parameterManage}>
              <Button
                onClick={() => {
                  setSelected(null);
                  setOpen(true);
                }}
              >
                {t('planning.addParameter')}
              </Button>
            </Can>
          </div>
        </div>
        {parameters.isError && <Alert variant="destructive">{problemMessage(parameters.error)}</Alert>}
        <DataGrid<PlanningParameterItemView>
          columns={columns}
          rows={pageItems}
          total={items.length}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={parameters.isFetching}
        />
      </div>
      <PlanningParameterDialog open={open} onOpenChange={setOpen} item={selected} />
    </ProvenanceProvider>
  );
}
