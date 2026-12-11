import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { PROCESS_DEFINITIONS_PATH } from './paths';
import { PRODUCTION_PERMISSIONS } from './permissions';

export { PROCESS_DEFINITION_STEP_PATH, PROCESS_DEFINITIONS_PATH } from './paths';

export const productionModule: ModuleDescriptor = {
  key: 'production',
  titleFa: 'تولید',
};

export const productionNav: readonly NavItem[] = [
  {
    to: '/production/batches',
    labelKey: 'nav.productionBatches',
    permission: PRODUCTION_PERMISSIONS.batchView,
  },
  {
    to: PROCESS_DEFINITIONS_PATH,
    labelKey: 'nav.productionDefinitions',
    permission: PRODUCTION_PERMISSIONS.batchView,
  },
  {
    to: '/production/yield-settings',
    labelKey: 'nav.productionYieldSettings',
    permission: PRODUCTION_PERMISSIONS.yieldManage,
  },
];

export { PRODUCTION_PERMISSIONS, PRODUCTION_BATCH_ENTITY } from './permissions';
export { PRODUCTION_KEY } from './queryKeys';
export { productionMessages } from './i18n-keys';
export { useWasteReport } from './api/readingWasteHooks';

export const loadProcessDefinitionsPage = () => import('./pages/ProcessDefinitionsPage');
export const loadProductionBatchesPage = () => import('./pages/ProductionBatchesPage');
export const loadProductionBatchFilePage = () => import('./pages/ProductionBatchFilePage');
export const loadYieldSettingsPage = () => import('./pages/YieldSettingsPage');
