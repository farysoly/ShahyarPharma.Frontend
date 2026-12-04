import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { MRP_PERMISSIONS } from './permissions';

export const mrpModule: ModuleDescriptor = {
  key: 'mrp',
  titleFa: 'برنامه‌ریزی نیاز مواد (MRP)',
};

export const mrpNav: readonly NavItem[] = [
  { to: '/mrp/runs', labelKey: 'nav.mrpRuns', permission: MRP_PERMISSIONS.runView },
];

export { MRP_PERMISSIONS, MRP_RUN_ENTITY } from './permissions';
export { mrpFaMessages } from './i18n-keys';
export const loadMrpRunsPage = () => import('./pages/MrpRunsPage');
export const loadMrpRunResultsPage = () => import('./pages/MrpRunResultsPage');
