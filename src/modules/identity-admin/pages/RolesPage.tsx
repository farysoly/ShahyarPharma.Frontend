import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { usePermissionCatalog, useRoles, type RoleView } from '../api';
import { RoleFormDialog } from '../components/roles/RoleFormDialog';
import { useRoleGridColumns } from '../components/roles/roleGridColumns';
import { IDENTITY_PERMISSIONS } from '../permissions';

export function RolesPage() {
  const { t } = useTranslation();
  const canCreate = useCan(IDENTITY_PERMISSIONS.rolesManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, sort: 'name' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<RoleView | null>(null);
  const roles = useRoles();
  const catalog = usePermissionCatalog();
  const columns = useRoleGridColumns();
  const items = useMemo(() => roles.data ?? [], [roles.data]);
  const pageItems = useMemo(() => {
    const start = (query.page - 1) * query.pageSize;
    return items.slice(start, start + query.pageSize);
  }, [items, query.page, query.pageSize]);
  const list = useListQueryState(
    { isPending: roles.isPending, isError: roles.isError, data: { total: items.length } },
    false,
  );
  return (
    <>
      <ListPage
        title={t('identity.roles.title')}
        actions={
          <Can permission={IDENTITY_PERMISSIONS.rolesManage}>
            <CreateButton
              onClick={() => {
                setEditing(null);
                setCreating(true);
              }}
            >
              {t('identity.roles.create')}
            </CreateButton>
          </Can>
        }
        {...(roles.isError ? { error: roles.error } : catalog.isError ? { error: catalog.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'lock',
          title: t('identity.roles.empty.title'),
          text: canCreate ? t('identity.roles.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('identity.roles.create'),
                onCta: () => {
                  setEditing(null);
                  setCreating(true);
                },
              }
            : {}),
        }}
      >
        <DataGrid<RoleView>
          columns={columns}
          rows={pageItems}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(roles)}
          onRowClicked={(r) => {
            setCreating(false);
            setEditing(r);
          }}
        />
      </ListPage>
      <RoleFormDialog
        key={editing === null ? 'new' : String(editing.id)}
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        role={editing}
        catalog={catalog.data ?? []}
      />
    </>
  );
}
