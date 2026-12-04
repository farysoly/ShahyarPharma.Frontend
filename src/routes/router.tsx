import { createRootRoute, createRoute, lazyRouteComponent, Outlet } from '@tanstack/react-router';

import { AuthenticatedLayout, identityAccessNav, loadLoginPage, loadMePage } from '@shahyar/identity-access';
import { loadUnitsPage, REFERENCE_PERMISSIONS, referenceNav } from '@shahyar/reference';
import {
  loadApprovedSourcesPage,
  loadBomDetailPage,
  loadBomsPage,
  loadCustomersPage,
  loadItemsPage,
  loadProductsPage,
  loadSpecsPage,
  loadSuppliersPage,
  MASTER_DATA_PERMISSIONS,
  masterDataNav,
} from '../modules/master-data';
import { loadStatusSetsPage, WORKFLOW_PERMISSIONS, workflowNav } from '../modules/workflow';

// Code-based TanStack Router (D-159): route definitions only. Pages live in the platform module packages (@shahyar/*, D-168)
// and ShahyarPharma's own src/modules, and load lazily (own chunks, so
// AG Grid stays out of the main/login bundle); fallback screens and the router instance are in src/app.

const rootRoute = createRootRoute({ component: Outlet });

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>): { reason?: string } =>
    typeof search['reason'] === 'string' ? { reason: search['reason'] } : {},
  component: lazyRouteComponent(loadLoginPage, 'LoginPage'),
});

const nav = [...identityAccessNav, ...referenceNav, ...workflowNav, ...masterDataNav];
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
const unitsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/reference/units',
  staticData: { permission: REFERENCE_PERMISSIONS.unitsView },
  component: lazyRouteComponent(loadUnitsPage, 'UnitsPage'),
});
const statusSetsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/settings/workflow/status-sets',
  staticData: { permission: WORKFLOW_PERMISSIONS.statusSetView },
  component: lazyRouteComponent(loadStatusSetsPage, 'StatusSetsPage'),
});
const itemsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/items',
  staticData: { permission: MASTER_DATA_PERMISSIONS.itemView },
  component: lazyRouteComponent(loadItemsPage, 'ItemsPage'),
});
const productsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/products',
  staticData: { permission: MASTER_DATA_PERMISSIONS.productView },
  component: lazyRouteComponent(loadProductsPage, 'ProductsPage'),
});
const bomsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/boms',
  staticData: { permission: MASTER_DATA_PERMISSIONS.bomView },
  component: lazyRouteComponent(loadBomsPage, 'BomsPage'),
});
const bomDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/boms/$bomId',
  staticData: { permission: MASTER_DATA_PERMISSIONS.bomView },
  component: lazyRouteComponent(loadBomDetailPage, 'BomDetailPage'),
});
const suppliersRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/suppliers',
  staticData: { permission: MASTER_DATA_PERMISSIONS.supplierView },
  component: lazyRouteComponent(loadSuppliersPage, 'SuppliersPage'),
});
const approvedSourcesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/approved-sources',
  staticData: { permission: MASTER_DATA_PERMISSIONS.supplierView },
  component: lazyRouteComponent(loadApprovedSourcesPage, 'ApprovedSourcesPage'),
});
const specsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/specs',
  staticData: { permission: MASTER_DATA_PERMISSIONS.specView },
  component: lazyRouteComponent(loadSpecsPage, 'SpecsPage'),
});
const customersRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/master-data/customers',
  staticData: { permission: MASTER_DATA_PERMISSIONS.customerView },
  component: lazyRouteComponent(loadCustomersPage, 'CustomersPage'),
});

export const routeTree = rootRoute.addChildren([
  loginRoute,
  appRoute.addChildren([
    homeRoute,
    unitsRoute,
    statusSetsRoute,
    itemsRoute,
    productsRoute,
    bomsRoute,
    bomDetailRoute,
    suppliersRoute,
    approvedSourcesRoute,
    specsRoute,
    customersRoute,
  ]),
]);
