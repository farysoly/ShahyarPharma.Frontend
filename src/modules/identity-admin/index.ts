import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { IDENTITY_PERMISSIONS } from './permissions';

export const identityAdminModule: ModuleDescriptor = {
  key: 'identity-admin',
  titleFa: 'مدیریت کاربران',
};

export const identityAdminNav: readonly NavItem[] = [
  { to: '/settings/users', labelKey: 'nav.users', permission: IDENTITY_PERMISSIONS.usersView },
  { to: '/settings/roles', labelKey: 'nav.roles', permission: IDENTITY_PERMISSIONS.rolesView },
];

export { IDENTITY_PERMISSIONS } from './permissions';
export { identityAdminI18nKeys } from './i18n-keys';

export const loadUsersPage = () => import('./pages/UsersPage');
export const loadRolesPage = () => import('./pages/RolesPage');
export const loadProfilePage = () => import('./pages/ProfilePage');
export const loadChangePasswordPage = () => import('./pages/ChangePasswordPage');
