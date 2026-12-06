import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useActivateUnitConversion,
  useDeactivateUnitConversion,
  useUnitConversions,
  type UnitConversionView,
} from '../api';
import { ConversionFormDialog } from '../components/ConversionFormDialog';
import { ReasonDialog } from '../components/ReasonDialog';
import { REFERENCE_ADMIN_PERMISSIONS } from '../permissions';

export function UnitConversionsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'fromUnitCode' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<UnitConversionView | null>(null);
  const [toggling, setToggling] = useState<UnitConversionView | null>(null);
  const list = useUnitConversions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const activate = useActivateUnitConversion();
  const deactivate = useDeactivateUnitConversion();
  const columns = useMemo(
    () => [
      { field: 'fromUnitCode' as const, headerName: t('ref.conv.from'), cellClass: 'font-mono' },
      { field: 'toUnitCode' as const, headerName: t('ref.conv.to'), cellClass: 'font-mono' },
      { field: 'factor' as const, headerName: t('ref.conv.factor'), cellClass: 'font-mono' },
      {
        field: 'isActive' as const,
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: UnitConversionView }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [t],
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid gap-1">
          <h1 className="text-xl font-bold">{t('ref.conv.title')}</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">{t('ref.conv.intro')}</p>
        </div>
        <Can permission={REFERENCE_ADMIN_PERMISSIONS.unitsManage}>
          <Button
            onClick={() => {
              setEditing(null);
              setCreating(true);
            }}
          >
            {t('ref.conv.create')}
          </Button>
        </Can>
      </div>
      {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
      <DataGrid<UnitConversionView>
        columns={columns}
        rows={list.data?.items}
        total={list.data?.total ?? 0}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={list.isFetching}
        onRowClicked={(r) => {
          setCreating(false);
          setEditing(r);
        }}
      />
      <Can permission={REFERENCE_ADMIN_PERMISSIONS.unitsManage}>
        {editing !== null && (
          <Button
            variant="outline"
            className="w-fit"
            onClick={() => {
              setToggling(editing);
            }}
          >
            {editing.isActive ? t('ref.conv.deactivate') : t('ref.conv.activate')}
          </Button>
        )}
      </Can>
      <ConversionFormDialog
        key={editing === null ? 'new' : String(editing.id)}
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        conversion={editing}
      />
      <ReasonDialog
        open={toggling !== null}
        onOpenChange={(open) => {
          if (!open) setToggling(null);
        }}
        title={toggling?.isActive === true ? t('ref.conv.deactivate') : t('ref.conv.activate')}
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
