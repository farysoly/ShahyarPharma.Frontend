import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePermissionCatalog, useRoles, type RoleView } from '../api';
import { RoleFormDialog } from '../components/roles/RoleFormDialog';
import { useRoleGridColumns } from '../components/roles/roleGridColumns';
import { IDENTITY_PERMISSIONS } from '../permissions';

export function RolesPage() {
  const { t } = useTranslation();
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
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{t('identity.roles.title')}</h1>
        <Can permission={IDENTITY_PERMISSIONS.rolesManage}>
          <Button
            onClick={() => {
              setEditing(null);
              setCreating(true);
            }}
          >
            {t('identity.roles.create')}
          </Button>
        </Can>
      </div>
      {roles.isError && <Alert variant="destructive">{problemMessage(roles.error)}</Alert>}
      {catalog.isError && <Alert variant="destructive">{problemMessage(catalog.error)}</Alert>}
      <DataGrid<RoleView>
        columns={columns}
        rows={pageItems}
        total={items.length}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={roles.isFetching}
        onRowClicked={(r) => {
          setCreating(false);
          setEditing(r);
        }}
      />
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
    </div>
  );
}
