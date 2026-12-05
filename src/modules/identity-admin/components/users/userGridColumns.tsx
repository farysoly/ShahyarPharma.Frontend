import type { ColDef } from '@shahyar/data-grid';
import { StatusBadge } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { RoleView, UserView } from '../../api';

export function useUserGridColumns(roles: readonly RoleView[]): ColDef<UserView>[] {
  const { t } = useTranslation();
  const roleNames = useMemo(() => new Map(roles.map((r) => [r.id, r.name])), [roles]);
  return useMemo(
    () => [
      {
        field: 'userName',
        headerName: t('identity.users.userName'),
        sortable: true,
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: UserView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.userName}
            </span>
          ),
      },
      { field: 'displayName', headerName: t('identity.users.displayName'), sortable: true },
      {
        colId: 'roles',
        headerName: t('identity.users.roles'),
        cellRenderer: (p: { data?: UserView | undefined }) => {
          if (p.data === undefined) return null;
          const names = p.data.roleIds.map((id) => roleNames.get(id)).filter((n) => n !== undefined);
          return names.length === 0 ? t('identity.users.noRoles') : names.join('، ');
        },
      },
      {
        field: 'isActive',
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: UserView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
      {
        colId: 'mustChange',
        headerName: t('identity.users.mustChangePassword'),
        cellRenderer: (p: { data?: UserView | undefined }) =>
          p.data?.mustChangePassword === true ? <Badge variant="secondary">{t('app.yes')}</Badge> : null,
      },
      {
        field: 'lastLoginAtUtc',
        headerName: t('identity.users.lastLogin'),
        sortable: true,
        cellRenderer: (p: { data?: UserView | undefined }) =>
          p.data === undefined ? null : formatJalaliDateTime(p.data.lastLoginAtUtc),
      },
    ],
    [roleNames, t],
  );
}
