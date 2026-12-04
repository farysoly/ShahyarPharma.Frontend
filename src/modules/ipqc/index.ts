import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { IPQC_PERMISSIONS } from './permissions';

export const ipqcModule: ModuleDescriptor = {
  key: 'ipqc',
  titleFa: 'IPQC',
};

export const ipqcNav: readonly NavItem[] = [
  { to: '/ipqc/queue', labelKey: 'nav.ipqcQueue', permission: IPQC_PERMISSIONS.decisionView },
  { to: '/ipqc/outcome-effects', labelKey: 'nav.ipqcEffects', permission: IPQC_PERMISSIONS.decisionView },
];

export { IPQC_PERMISSIONS, IPQC_DECISION_ENTITY } from './permissions';
export { ipqcMessages } from './i18n-keys';

export const loadIpqcQueuePage = () => import('./pages/IpqcQueuePage');
export const loadOutcomeEffectsPage = () => import('./pages/OutcomeEffectsPage');
