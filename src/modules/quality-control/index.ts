import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { QUALITY_CONTROL_PERMISSIONS } from './permissions';

export const qualityControlModule: ModuleDescriptor = {
  key: 'quality-control',
  titleFa: 'کنترل کیفیت',
};

export const qualityControlNav: readonly NavItem[] = [
  {
    to: '/quality-control/queue',
    labelKey: 'nav.qcQueue',
    permission: QUALITY_CONTROL_PERMISSIONS.sampleManage,
  },
  { to: '/quality-control/oos', labelKey: 'nav.qcOos', permission: QUALITY_CONTROL_PERMISSIONS.oosView },
];

export { QUALITY_CONTROL_PERMISSIONS, OOS_ENTITY } from './permissions';
export { qualityControlI18nKeys } from './i18n-keys';
export { SampleResultsSection } from './components/results/SampleResultsSection';
export type { SampleView } from './api';
export { useCreateSample, useSamples } from './api/sampleHooks';
export { useCreateQcDecision, useQcDecisions } from './api/decisionHooks';

export const loadQcQueuePage = () => import('./pages/QcQueuePage');
export const loadQcLotWorkbenchPage = () => import('./pages/QcLotWorkbenchPage');
export const loadOosListPage = () => import('./pages/OosListPage');
export const loadOosDetailPage = () => import('./pages/OosDetailPage');
