import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { QUALITY_ASSURANCE_PERMISSIONS } from './permissions';

export const qualityAssuranceModule: ModuleDescriptor = {
  key: 'quality-assurance',
  titleFa: 'تضمین کیفیت',
};

export const qualityAssuranceNav: readonly NavItem[] = [
  {
    to: '/quality-assurance/deviations',
    labelKey: 'nav.qaDeviations',
    permission: QUALITY_ASSURANCE_PERMISSIONS.deviationView,
  },
];

export { QUALITY_ASSURANCE_PERMISSIONS, DEVIATION_ENTITY } from './permissions';
export { qualityAssuranceMessages } from './i18n-keys';

export const loadDeviationsPage = () => import('./pages/DeviationsPage');
export const loadDeviationDetailPage = () => import('./pages/DeviationDetailPage');
export const loadBatchReleasePage = () => import('./pages/BatchReleasePage');
