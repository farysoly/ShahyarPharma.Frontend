import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { IPQC_PERMISSIONS } from './permissions';

export const ipqcModule: ModuleDescriptor = {
  key: 'ipqc',
  titleFa: 'کنترل حین تولید',
};

export const ipqcNav: readonly NavItem[] = [
  { to: '/ipqc/queue', labelKey: 'nav.ipqcQueue', permission: IPQC_PERMISSIONS.decisionView },
  { to: '/ipqc/decisions', labelKey: 'nav.ipqcDecisions', permission: IPQC_PERMISSIONS.decisionView },
  { to: '/ipqc/outcome-effects', labelKey: 'nav.ipqcEffects', permission: IPQC_PERMISSIONS.decisionView },
];

export { IPQC_PERMISSIONS, IPQC_DECISION_ENTITY } from './permissions';
export { ipqcMessages } from './i18n-keys';
export { controlPointCaption } from './controlPointCaption';

export const loadIpqcQueuePage = () => import('./pages/IpqcQueuePage');
export const loadIpqcDecisionsPage = () => import('./pages/IpqcDecisionsPage');
export const loadOutcomeEffectsPage = () => import('./pages/OutcomeEffectsPage');
