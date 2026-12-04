import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import type { ValueFormatterParams, ValueGetterParams } from 'ag-grid-community';
import { DataGrid, type ColDef, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can, StatusBadge } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Alert, Button, Input } from '@shahyar/ui';

import { useStatusSets, type StatusSetSummaryView } from '../api';
import { StatusSetDetailsSheet } from '../components/StatusSetDetailsSheet';
import { StatusSetFormDialog } from '../components/forms/StatusSetFormDialog';
import { WORKFLOW_PERMISSIONS } from '../permissions';

/** Status set definitions (MVP 1.0): paged list + filters + create + details. */
export function StatusSetsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());

  const sets = useStatusSets({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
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

  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };

  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('workflow.title')}</h1>
          <div className="flex gap-2">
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
          </div>
        </div>
        {sets.isError && <Alert variant="destructive">{problemMessage(sets.error)}</Alert>}
        <DataGrid<StatusSetSummaryView>
          columns={columns}
          rows={sets.data?.items}
          total={sets.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(s) => String(s.id)}
          loading={sets.isFetching}
          onRowClicked={(s) => {
            setSelected(s.id);
          }}
          toolbar={
            <>
              <Input
                aria-label={t('app.search')}
                placeholder={t('app.search')}
                className="w-56"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
              />
              <div className="w-40">
                <SelectField
                  id="wf-active"
                  label={t('workflow.statusCol')}
                  placeholder={t('app.all')}
                  options={[
                    { value: 'true', label: t('app.active') },
                    { value: 'false', label: t('app.inactive') },
                  ]}
                  value={active}
                  onChange={(v) => {
                    setActive(v);
                    resetPage();
                  }}
                />
              </div>
            </>
          }
        />
      </div>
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
