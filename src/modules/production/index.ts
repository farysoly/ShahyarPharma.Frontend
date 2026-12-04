import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { PRODUCTION_PERMISSIONS } from './permissions';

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
    to: '/production/process-definitions',
    labelKey: 'nav.productionDefinitions',
    permission: PRODUCTION_PERMISSIONS.batchView,
  },
];

export { PRODUCTION_PERMISSIONS, PRODUCTION_BATCH_ENTITY } from './permissions';
export { productionMessages } from './i18n-keys';

export const loadProcessDefinitionsPage = () => import('./pages/ProcessDefinitionsPage');
export const loadProductionBatchesPage = () => import('./pages/ProductionBatchesPage');
export const loadProductionBatchFilePage = () => import('./pages/ProductionBatchFilePage');
