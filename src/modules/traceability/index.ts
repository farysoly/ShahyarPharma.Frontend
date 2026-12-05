import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { TRACEABILITY_PERMISSIONS } from './permissions';

export const traceabilityModule: ModuleDescriptor = {
  key: 'traceability',
  titleFa: 'ردیابی',
};

export const traceabilityNav: readonly NavItem[] = [
  {
    to: '/traceability',
    labelKey: 'nav.traceability',
    permission: TRACEABILITY_PERMISSIONS.view,
  },
];

export { TRACEABILITY_PERMISSIONS } from './permissions';
export { traceabilityMessages } from './i18n-keys';

export const loadTraceabilityPage = () => import('./pages/TraceabilityPage');
