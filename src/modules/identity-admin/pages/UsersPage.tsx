import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useRoles, useUsers, type UserView } from '../api';
import { UserDetailsSheet } from '../components/users/UserDetailsSheet';
import { UserFormDialog } from '../components/users/UserFormDialog';
import { useUserGridColumns } from '../components/users/userGridColumns';
import { IDENTITY_PERMISSIONS } from '../permissions';

export function UsersPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'userName' });
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const users = useUsers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
  });
  const roles = useRoles();
  const columns = useUserGridColumns(roles.data ?? []);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{t('identity.users.title')}</h1>
        <Can permission={IDENTITY_PERMISSIONS.usersManage}>
          <Button
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('identity.users.create')}
          </Button>
        </Can>
      </div>
      {users.isError && <Alert variant="destructive">{problemMessage(users.error)}</Alert>}
      {roles.isError && <Alert variant="destructive">{problemMessage(roles.error)}</Alert>}
      <DataGrid<UserView>
        columns={columns}
        rows={users.data?.items}
        total={users.data?.total ?? 0}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => String(r.id)}
        loading={users.isFetching}
        onRowClicked={(r) => {
          setSelected(r.id);
        }}
        toolbar={
          <Input
            aria-label={t('app.search')}
            placeholder={t('app.search')}
            className="w-56"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setQuery((q) => ({ ...q, page: 1 }));
            }}
          />
        }
      />
      <UserDetailsSheet
        id={selected}
        roles={roles.data ?? []}
        onClose={() => {
          setSelected(null);
        }}
      />
      <UserFormDialog open={creating} onOpenChange={setCreating} roles={roles.data ?? []} />
    </div>
  );
}
