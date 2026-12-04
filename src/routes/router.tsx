import { createRootRoute, createRoute, lazyRouteComponent, Outlet } from '@tanstack/react-router';

import { AuthenticatedLayout, identityAccessNav, loadLoginPage, loadMePage } from '@shahyar/identity-access';
import { referenceNav } from '@shahyar/reference';
import { finishedGoodsNav } from '../modules/finished-goods';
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

const rootRoute = createRootRoute({ component: Outlet });

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>): { reason?: string } =>
    typeof search['reason'] === 'string' ? { reason: search['reason'] } : {},
  component: lazyRouteComponent(loadLoginPage, 'LoginPage'),
});

const nav = [
  ...identityAccessNav,
  ...referenceNav,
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
  ...finishedGoodsNav,
];
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: () => <AuthenticatedLayout nav={nav} />,
});

const homeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  component: lazyRouteComponent(loadMePage, 'MePage'),
});

export const routeTree = rootRoute.addChildren([
  loginRoute,
  appRoute.addChildren([homeRoute, ...createAppPages(appRoute)]),
]);
