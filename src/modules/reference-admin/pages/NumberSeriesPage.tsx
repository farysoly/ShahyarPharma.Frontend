import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../shared/labels';
import { ListPage, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import {
  useActivateNumberSeries,
  useDeactivateNumberSeries,
  useNumberSeries,
  type NumberSeriesView,
} from '../api';
import { ReasonDialog } from '../components/ReasonDialog';
import { SeriesFormDialog } from '../components/SeriesFormDialog';
import { patternSample } from '../patternSample';
import { REFERENCE_ADMIN_PERMISSIONS } from '../permissions';
import { seriesCodeCaption } from '../seriesCodeCaption';

export function NumberSeriesPage() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const canCreate = useCan(REFERENCE_ADMIN_PERMISSIONS.seriesManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, sort: 'code' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<NumberSeriesView | null>(null);
  const [toggling, setToggling] = useState<NumberSeriesView | null>(null);
  const listQuery = useNumberSeries();
  const activate = useActivateNumberSeries();
  const deactivate = useDeactivateNumberSeries();
  const items = useMemo(() => listQuery.data ?? [], [listQuery.data]);
  const pageItems = useMemo(() => {
    const start = (query.page - 1) * query.pageSize;
    return items.slice(start, start + query.pageSize);
  }, [items, query.page, query.pageSize]);
  const list = useListQueryState(
    { isPending: listQuery.isPending, isError: listQuery.isError, data: { total: items.length } },
    false,
  );
  const columns = useMemo(
    () => [
      {
        field: 'code' as const,
        headerName: t('ref.series.code'),
        valueFormatter: (p: { data?: NumberSeriesView | undefined }) =>
          p.data === undefined ? '' : seriesCodeCaption(p.data.code, p.data.nameFa, label),
      },
      { field: 'nameFa' as const, headerName: t('ref.series.name') },
      { field: 'pattern' as const, headerName: t('ref.series.pattern'), cellClass: 'font-mono' },
      {
        colId: 'sample',
        headerName: t('ref.series.sample'),
        cellClass: 'font-mono',
        valueGetter: (p: { data?: NumberSeriesView | undefined }) =>
          p.data === undefined ? '' : patternSample(p.data.pattern),
      },
      {
        field: 'resetPolicy' as const,
        headerName: t('ref.series.resetPolicy'),
        cellRenderer: (p: { data?: NumberSeriesView | undefined }) =>
          p.data === undefined ? null : t(`ref.series.reset${p.data.resetPolicy}`),
      },
      {
        field: 'isActive' as const,
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: NumberSeriesView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [label, t],
  );
  return (
    <>
      <ListPage
        title={t('ref.series.title')}
        actions={
          <Can permission={REFERENCE_ADMIN_PERMISSIONS.seriesManage}>
            <CreateButton
              onClick={() => {
                setEditing(null);
                setCreating(true);
              }}
            >
              {t('ref.series.create')}
            </CreateButton>
          </Can>
        }
        {...(listQuery.isError ? { error: listQuery.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'list',
          title: t('ref.series.empty.title'),
          text: canCreate ? t('ref.series.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('ref.series.create'),
                onCta: () => {
                  setEditing(null);
                  setCreating(true);
                },
              }
            : {}),
        }}
      >
        <DataGrid<NumberSeriesView>
          columns={columns}
          rows={pageItems}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(listQuery)}
          onRowClicked={(r) => {
            setCreating(false);
            setEditing(r);
          }}
        />
        <Can permission={REFERENCE_ADMIN_PERMISSIONS.seriesManage}>
          {editing !== null && (
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => {
                setToggling(editing);
              }}
            >
              {editing.isActive ? t('ref.series.deactivate') : t('ref.series.activate')}
            </Button>
          )}
        </Can>
      </ListPage>
      <SeriesFormDialog
        key={editing === null ? 'new' : String(editing.id)}
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        series={editing}
      />
      <ReasonDialog
        open={toggling !== null}
        onOpenChange={(open) => {
          if (!open) setToggling(null);
        }}
        title={toggling?.isActive === true ? t('ref.series.deactivate') : t('ref.series.activate')}
        pending={activate.isPending || deactivate.isPending}
        error={activate.error ?? deactivate.error}
        onConfirm={(changeReason) => {
          if (toggling === null) return;
          const req = {
            id: toggling.id,
            rowVersion: toggling.rowVersion,
            body: { changeReason },
          };
          const done = () => {
            setToggling(null);
          };
          if (toggling.isActive) deactivate.mutate(req, { onSuccess: done });
          else activate.mutate(req, { onSuccess: done });
        }}
      />
    </>
  );
}
