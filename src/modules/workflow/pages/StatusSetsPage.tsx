import type { ValueFormatterParams, ValueGetterParams } from 'ag-grid-community';
import { DataGrid, type ColDef, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../shared/labels';
import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useStatusSets, type StatusSetSummaryView } from '../api';
import { StatusSetDetailsSheet } from '../components/StatusSetDetailsSheet';
import { StatusSetFormDialog } from '../components/forms/StatusSetFormDialog';
import { WORKFLOW_PERMISSIONS } from '../permissions';

/** Status set definitions (MVP 1.0): paged list + filters + create + details. */
export function StatusSetsPage() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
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
      {
        field: 'code',
        headerName: t('workflow.code'),
        sortable: true,
        valueFormatter: (p: ValueFormatterParams<StatusSetSummaryView>) => {
          const code = p.data?.code;
          if (p.data === undefined || code === undefined) return '';
          const named = label('statusSet', code);
          return named === code ? p.data.name : named;
        },
      },
      { field: 'name', headerName: t('workflow.name'), sortable: true },
      {
        field: 'entityType',
        headerName: t('workflow.entityType'),
        sortable: true,
        valueFormatter: (p: ValueFormatterParams<StatusSetSummaryView>) =>
          p.data === undefined ? '' : label('entityType', p.data.entityType),
      },
      {
        field: 'isActive',
        headerName: t('workflow.statusCol'),
        cellRenderer: (p: { data?: StatusSetSummaryView | undefined }) =>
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
    [label, t],
  );
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(sets, searchOn || active !== '');
  return (
    <>
      <ListPage
        title={t('workflow.title')}
        actions={
          <>
            <Can permission={WORKFLOW_PERMISSIONS.statusSetManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('workflow.createSet')}
              </CreateButton>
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
          loading={useGridLoading(sets)}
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
    </>
  );
}
