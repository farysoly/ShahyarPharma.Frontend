import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useListQueryState } from '../../../shared/list';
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
  const list = useListQueryState(
    {
      isPending: parameters.isPending,
      isError: parameters.isError,
      ...(parameters.data === undefined ? {} : { data: { total: items.length } }),
    },
    false,
  );
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('planning.parameters.title')}
        actions={
          <>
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
          </>
        }
        {...(parameters.isError ? { error: parameters.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'cog',
          title: t('planning.parameters.empty.title'),
          text: canEdit ? t('planning.parameters.empty.text') : t('list.empty.askAdmin'),
          ...(canEdit
            ? {
                cta: t('planning.addParameter'),
                onCta: () => {
                  setSelected(null);
                  setOpen(true);
                },
              }
            : {}),
        }}
      >
        <DataGrid<PlanningParameterItemView>
          columns={columns}
          rows={pageItems}
          total={items.length}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={parameters.isFetching}
        />
      </ListPage>
      <PlanningParameterDialog open={open} onOpenChange={setOpen} item={selected} />
    </ProvenanceProvider>
  );
}
