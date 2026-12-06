import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import type { ValueFormatterParams, ValueGetterParams } from 'ag-grid-community';
import { DataGrid, type ColDef, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { useStatusSets, type StatusSetSummaryView } from '../api';
import { StatusSetDetailsSheet } from '../components/StatusSetDetailsSheet';
import { StatusSetFormDialog } from '../components/forms/StatusSetFormDialog';
import { WORKFLOW_PERMISSIONS } from '../permissions';

/** Status set definitions (MVP 1.0): paged list + filters + create + details. */
export function StatusSetsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(WORKFLOW_PERMISSIONS.statusSetManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const sets = useStatusSets({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useMemo<ColDef<StatusSetSummaryView>[]>(
    () => [
      { field: 'code', headerName: t('workflow.code'), sortable: true, cellClass: 'font-mono' },
      { field: 'name', headerName: t('workflow.name'), sortable: true },
      {
        field: 'entityType',
        headerName: t('workflow.entityType'),
        sortable: true,
        cellClass: 'font-mono',
      },
      {
        field: 'isActive',
        headerName: t('workflow.statusCol'),
        cellRenderer: (p: { data?: StatusSetSummaryView }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        field: 'versionNumber',
        headerName: t('workflow.version'),
        valueFormatter: (p: ValueFormatterParams<StatusSetSummaryView>) =>
          p.data === undefined ? '' : formatInteger(p.data.versionNumber),
      },
      {
        colId: 'modifiedAtUtc',
        headerName: t('workflow.modifiedAt'),
        valueGetter: (p: ValueGetterParams<StatusSetSummaryView>) =>
          formatJalaliDateTime(p.data?.audit.modifiedAtUtc),
      },
    ],
    [t],
  );
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(sets, searchOn || active !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('workflow.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={WORKFLOW_PERMISSIONS.statusSetManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('workflow.createSet')}
              </Button>
            </Can>
          </>
        }
        {...(sets.isError ? { error: sets.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'route',
          title: t('workflow.empty.title'),
          text: canCreate ? t('workflow.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('workflow.createSet'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <SearchField
              value={term}
              onChange={(value) => {
                setTerm(value);
                bump();
              }}
            />
            <ActiveFilter
              id="wf-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<StatusSetSummaryView>
          columns={columns}
          rows={sets.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(s) => String(s.id)}
          loading={sets.isFetching}
          onRowClicked={(s) => {
            setSelected(s.id);
          }}
        />
      </ListPage>
      <StatusSetDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <StatusSetFormDialog open={creating} onOpenChange={setCreating} set={null} />
    </ProvenanceProvider>
  );
}
