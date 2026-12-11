import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { PLANNING_PERMISSIONS } from './permissions';

export const planningModule: ModuleDescriptor = {
  key: 'planning',
  titleFa: 'برنامه‌ریزی فروش و تولید اصلی',
};

export const planningNav: readonly NavItem[] = [
  {
    to: '/planning/sales-history',
    labelKey: 'nav.planningSalesHistory',
    permission: PLANNING_PERMISSIONS.salesView,
  },
  {
    to: '/planning/parameters',
    labelKey: 'nav.planningParameters',
    permission: PLANNING_PERMISSIONS.parameterManage,
  },
  {
    to: '/planning/forecasts',
    labelKey: 'nav.planningForecasts',
    permission: PLANNING_PERMISSIONS.forecastView,
  },
  {
    to: '/planning/forecasts/workbench',
    labelKey: 'nav.planningWorkbench',
    permission: PLANNING_PERMISSIONS.forecastView,
  },
  {
    to: '/planning/demand-signals',
    labelKey: 'nav.planningDemandSignals',
    permission: PLANNING_PERMISSIONS.forecastView,
  },
  { to: '/planning/mps', labelKey: 'nav.planningMps', permission: PLANNING_PERMISSIONS.mpsView },
  {
    to: '/planning/planned-batches',
    labelKey: 'nav.planningPlannedBatches',
    permission: PLANNING_PERMISSIONS.batchView,
  },
];

export { PLANNING_PERMISSIONS, PLANNED_BATCH_ENTITY } from './permissions';
export { PLANNING_KEY } from './queryKeys';
export { planningFaMessages } from './i18n-keys';
export { batchNumberText, isInitialStatus } from './batchNumberText';
export { PlannedBatchTransitionButtons } from './components/batches/PlannedBatchTransitionButtons';

export const loadSalesHistoryPage = () => import('./pages/SalesHistoryPage');
export const loadPlanningParametersPage = () => import('./pages/PlanningParametersPage');
export const loadForecastsPage = () => import('./pages/ForecastsPage');
export const loadForecastWorkbenchPage = () => import('./pages/ForecastWorkbenchPage');
export const loadDemandSignalsPage = () => import('./pages/DemandSignalsPage');
export const loadMpsListPage = () => import('./pages/MpsListPage');
export const loadMpsDetailPage = () => import('./pages/MpsDetailPage');
export const loadPlannedBatchesPage = () => import('./pages/PlannedBatchesPage');
