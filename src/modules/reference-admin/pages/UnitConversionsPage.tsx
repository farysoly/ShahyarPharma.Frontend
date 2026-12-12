import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { formatDecimal } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useUnitName } from '../../../shared/pickers';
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
  const canCreate = useCan(REFERENCE_ADMIN_PERMISSIONS.unitsManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'fromUnitCode' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<UnitConversionView | null>(null);
  const [toggling, setToggling] = useState<UnitConversionView | null>(null);
  const rows = useUnitConversions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const activate = useActivateUnitConversion();
  const deactivate = useDeactivateUnitConversion();
  const list = useListQueryState(rows, false);
  const { nameByCode } = useUnitName();
  const columns = useMemo(
    () => [
      {
        field: 'fromUnitCode' as const,
        headerName: t('ref.conv.from'),
        valueFormatter: (p: { data?: UnitConversionView | undefined }) =>
          p.data === undefined ? '' : nameByCode(p.data.fromUnitCode),
      },
      {
        field: 'toUnitCode' as const,
        headerName: t('ref.conv.to'),
        valueFormatter: (p: { data?: UnitConversionView | undefined }) =>
          p.data === undefined ? '' : nameByCode(p.data.toUnitCode),
      },
      {
        field: 'factor' as const,
        headerName: t('ref.conv.factor'),
        valueFormatter: (p: { data?: UnitConversionView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.factor),
      },
      {
        field: 'isActive' as const,
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: UnitConversionView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [nameByCode, t],
  );
  return (
    <>
      <ListPage
        title={t('ref.conv.title')}
        actions={
          <Can permission={REFERENCE_ADMIN_PERMISSIONS.unitsManage}>
            <CreateButton
              onClick={() => {
                setEditing(null);
                setCreating(true);
              }}
            >
              {t('ref.conv.create')}
            </CreateButton>
          </Can>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'swap',
          title: t('ref.conv.empty.title'),
          text: canCreate ? t('ref.conv.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('ref.conv.create'),
                onCta: () => {
                  setEditing(null);
                  setCreating(true);
                },
              }
            : {}),
        }}
      >
        <p className="max-w-3xl text-sm text-muted-foreground">{t('ref.conv.intro')}</p>
        <DataGrid<UnitConversionView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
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
      </ListPage>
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
    </>
  );
}
