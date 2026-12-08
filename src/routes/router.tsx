import { createRootRoute, createRoute, lazyRouteComponent, Outlet } from '@tanstack/react-router';

import { identityAccessNav } from '@shahyar/identity-access';
import { AppLayout, DocumentTitle, loadLoginPage, loadSetupPage } from '../modules/app-shell';
import { identityAdminNav, loadChangePasswordPage, loadProfilePage } from '../modules/identity-admin';
import { loadDashboardPage } from '../modules/dashboard';
import { referenceNav } from '@shahyar/reference';
import { referenceAdminNav } from '../modules/reference-admin';
import { finishedGoodsNav } from '../modules/finished-goods';
import { qualityAssuranceNav } from '../modules/quality-assurance';
import { traceabilityNav } from '../modules/traceability';
import { inventoryNav } from '../modules/inventory';
import { ipqcNav } from '../modules/ipqc';
import { masterDataNav } from '../modules/master-data';
import { mrpNav } from '../modules/mrp';
import { planningNav } from '../modules/planning';
import { productionNav } from '../modules/production';
import { purchasingNav } from '../modules/purchasing';
import { qualityControlNav } from '../modules/quality-control';
import { receivingNav } from '../modules/receiving';
import { workflowNav } from '../modules/workflow';
import { createAppPages } from './app-pages';

const nav = [
  ...identityAccessNav,
  ...identityAdminNav,
  ...referenceNav,
  ...referenceAdminNav,
  ...workflowNav,
  ...masterDataNav,
  ...planningNav,
  ...mrpNav,
  ...purchasingNav,
  ...receivingNav,
  ...inventoryNav,
  ...qualityControlNav,
  ...productionNav,
  ...ipqcNav,
  ...qualityAssuranceNav,
  ...finishedGoodsNav,
  ...traceabilityNav,
];

function RootLayout() {
  return (
    <>
      <DocumentTitle nav={nav} />
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({ component: RootLayout });

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>): { reason?: string } =>
    typeof search['reason'] === 'string' ? { reason: search['reason'] } : {},
  component: lazyRouteComponent(loadLoginPage, 'LoginPage'),
});

const setupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/setup',
  component: lazyRouteComponent(loadSetupPage, 'SetupPage'),
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: () => <AppLayout nav={nav} />,
});

const homeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  component: lazyRouteComponent(loadDashboardPage, 'DashboardPage'),
});

const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/profile',
  component: lazyRouteComponent(loadProfilePage, 'ProfilePage'),
});

const changePasswordRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/change-password',
  component: lazyRouteComponent(loadChangePasswordPage, 'ChangePasswordPage'),
});

export const routeTree = rootRoute.addChildren([
  loginRoute,
  setupRoute,
  appRoute.addChildren([homeRoute, profileRoute, changePasswordRoute, ...createAppPages(appRoute)]),
]);
