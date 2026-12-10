import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { RoleView } from '../../api';

export function useRoleGridColumns(): ColDef<RoleView>[] {
  const { t } = useTranslation();
  return useMemo(
    () => [
      { field: 'name', headerName: t('identity.roles.name'), sortable: true },
      {
        colId: 'permissions',
        headerName: t('identity.roles.permissions'),
        cellRenderer: (p: { data?: RoleView | undefined }) =>
          p.data === undefined
            ? null
            : t('identity.roles.permissionCount', { count: formatInteger(p.data.permissions.length) }),
      },
    ],
    [t],
  );
}
