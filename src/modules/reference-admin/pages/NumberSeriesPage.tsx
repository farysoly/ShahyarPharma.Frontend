import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useActivateNumberSeries,
  useDeactivateNumberSeries,
  useNumberSeries,
  type NumberSeriesView,
} from '../api';
import { ReasonDialog } from '../components/ReasonDialog';
import { SeriesFormDialog } from '../components/SeriesFormDialog';
import { REFERENCE_ADMIN_PERMISSIONS } from '../permissions';

export function NumberSeriesPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, sort: 'code' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<NumberSeriesView | null>(null);
  const [toggling, setToggling] = useState<NumberSeriesView | null>(null);
  const list = useNumberSeries();
  const activate = useActivateNumberSeries();
  const deactivate = useDeactivateNumberSeries();
  const items = useMemo(() => list.data ?? [], [list.data]);
  const pageItems = useMemo(() => {
    const start = (query.page - 1) * query.pageSize;
    return items.slice(start, start + query.pageSize);
  }, [items, query.page, query.pageSize]);
  const columns = useMemo(
    () => [
      {
        field: 'code' as const,
        headerName: t('ref.series.code'),
        cellClass: 'font-mono',
      },
      { field: 'nameFa' as const, headerName: t('ref.series.name') },
      { field: 'pattern' as const, headerName: t('ref.series.pattern'), cellClass: 'font-mono' },
      {
        field: 'resetPolicy' as const,
        headerName: t('ref.series.resetPolicy'),
        cellRenderer: (p: { data?: NumberSeriesView }) =>
          p.data === undefined ? null : t(`ref.series.reset${p.data.resetPolicy}`),
      },
      {
        field: 'isActive' as const,
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: NumberSeriesView }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{t('ref.series.title')}</h1>
        <Can permission={REFERENCE_ADMIN_PERMISSIONS.seriesManage}>
          <Button
            onClick={() => {
              setEditing(null);
              setCreating(true);
            }}
          >
            {t('ref.series.create')}
          </Button>
        </Can>
      </div>
      {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
      <DataGrid<NumberSeriesView>
        columns={columns}
        rows={pageItems}
        total={items.length}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={list.isFetching}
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
    </div>
  );
}
