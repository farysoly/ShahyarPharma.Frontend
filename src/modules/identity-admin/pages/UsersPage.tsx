import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  FilterBar,
  ListPage,
  SearchField,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useRoles, useUsers, type UserView } from '../api';
import { UserDetailsSheet } from '../components/users/UserDetailsSheet';
import { UserFormDialog } from '../components/users/UserFormDialog';
import { useUserGridColumns } from '../components/users/userGridColumns';
import { IDENTITY_PERMISSIONS } from '../permissions';

export function UsersPage() {
  const { t } = useTranslation();
  const canCreate = useCan(IDENTITY_PERMISSIONS.usersManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'userName' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const users = useUsers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
  });
  const roles = useRoles();
  const columns = useUserGridColumns();
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(users, searchOn);
  return (
    <>
      <ListPage
        title={t('identity.users.title')}
        actions={
          <Can permission={IDENTITY_PERMISSIONS.usersManage}>
            <CreateButton
              onClick={() => {
                setCreating(true);
              }}
            >
              {t('identity.users.create')}
            </CreateButton>
          </Can>
        }
        {...(users.isError ? { error: users.error } : roles.isError ? { error: roles.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          bump();
        }}
        empty={{
          icon: 'userCircle',
          title: t('identity.users.empty.title'),
          text: canCreate ? t('identity.users.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('identity.users.create'),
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
          </FilterBar>
        }
      >
        <DataGrid<UserView>
          columns={columns}
          rows={users.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(users)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <UserDetailsSheet
        id={selected}
        roles={roles.data ?? []}
        onClose={() => {
          setSelected(null);
        }}
      />
      <UserFormDialog open={creating} onOpenChange={setCreating} roles={roles.data ?? []} />
    </>
  );
}
