import type { ColDef } from '@shahyar/data-grid';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { RoleView } from '../../api';

export function useRoleGridColumns(): ColDef<RoleView>[] {
  const { t } = useTranslation();
  return useMemo(
    () => [
      {
        field: 'key',
        headerName: t('identity.roles.key'),
        cellClass: 'font-mono',
        cellRenderer: (p: { data?: RoleView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.key}
            </span>
          ),
      },
      { field: 'name', headerName: t('identity.roles.name') },
      {
        colId: 'permissions',
        headerName: t('identity.roles.permissions'),
        cellRenderer: (p: { data?: RoleView | undefined }) =>
          p.data === undefined
            ? null
            : t('identity.roles.permissionCount', { count: String(p.data.permissions.length) }),
      },
    ],
    [t],
  );
}
