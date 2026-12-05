import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { REFERENCE_ADMIN_PERMISSIONS } from './permissions';

export const referenceAdminModule: ModuleDescriptor = {
  key: 'reference-admin',
  titleFa: 'اطلاعات مرجع',
};

export const referenceAdminNav: readonly NavItem[] = [
  {
    to: '/settings/number-series',
    labelKey: 'nav.numberSeries',
    permission: REFERENCE_ADMIN_PERMISSIONS.seriesView,
  },
  {
    to: '/settings/lookups',
    labelKey: 'nav.lookups',
    permission: REFERENCE_ADMIN_PERMISSIONS.lookupsView,
  },
  {
    to: '/settings/unit-conversions',
    labelKey: 'nav.unitConversions',
    permission: REFERENCE_ADMIN_PERMISSIONS.unitsManage,
  },
];

export { REFERENCE_ADMIN_PERMISSIONS } from './permissions';
export { referenceAdminI18nKeys } from './i18n-keys';
export { AdminPageLink } from './components/AdminPageLink';
export const loadNumberSeriesPage = () => import('./pages/NumberSeriesPage');
export const loadLookupsPage = () => import('./pages/LookupsPage');
export const loadUnitConversionsPage = () => import('./pages/UnitConversionsPage');
