import type { ModuleDescriptor } from '@shahyar/lib';

export const dashboardModule: ModuleDescriptor = {
  key: 'dashboard',
  titleFa: 'داشبورد',
};

export { dashboardMessages } from './i18n-keys';
export const loadDashboardPage = () => import('./pages/DashboardPage');
