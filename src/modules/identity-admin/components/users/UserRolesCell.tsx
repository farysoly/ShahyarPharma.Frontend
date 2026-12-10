import { useTranslation } from 'react-i18next';

import { useRoles, type UserView } from '../../api';
import { resolveUserRoleNames } from './resolveUserRoleNames';

export function UserRolesCell({ data }: { readonly data?: UserView | undefined }) {
  const { t } = useTranslation();
  const roles = useRoles();
  if (data === undefined) return null;
  const names = resolveUserRoleNames(data.roleIds, roles.data ?? []);
  return names.length === 0 ? t('identity.users.noRoles') : names.join('، ');
}
