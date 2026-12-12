import { createRoute, lazyRouteComponent, redirect, type AnyRoute } from '@tanstack/react-router';

import { loadUnitsPage, REFERENCE_PERMISSIONS } from '@shahyar/reference';
import {
  loadLookupsPage,
  loadNumberSeriesPage,
  loadUnitConversionsPage,
  REFERENCE_ADMIN_PERMISSIONS,
} from '../modules/reference-admin';
import { IDENTITY_PERMISSIONS, loadRolesPage, loadUsersPage } from '../modules/identity-admin';
import {
  loadDeliveryNotePage,
  loadDeliveryNotesPage,
  loadExitRequestDetailPage,
  loadExitRequestsPage,
  loadFgLotsPage,
  FINISHED_GOODS_PERMISSIONS,
} from '../modules/finished-goods';
import {
  INVENTORY_PERMISSIONS,
  loadDispenseSettingsPage,
  loadDispensingPage,
  loadLocationsPage,
  loadLotDetailsPage,
  loadLotsPage,
  loadMaterialRequestAllocationPage,
  loadMaterialRequestsPage,
  loadOpeningBalancePage,
  loadStockReportPage,
} from '../modules/inventory';
import {
  IPQC_PERMISSIONS,
  loadIpqcDecisionsPage,
  loadIpqcQueuePage,
  loadOutcomeEffectsPage,
} from '../modules/ipqc';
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
} from '../modules/master-data';
import { loadMrpRunResultsPage, loadMrpRunsPage, MRP_PERMISSIONS } from '../modules/mrp';
import {
  loadDemandSignalsPage,
  loadForecastsPage,
  loadForecastWorkbenchPage,
  loadMpsDetailPage,
  loadMpsListPage,
  loadPlannedBatchesPage,
  loadPlanningParametersPage,
  loadSalesHistoryPage,
  PLANNING_PERMISSIONS,
} from '../modules/planning';
import {
  loadProcessDefinitionsPage,
  loadProductionBatchFilePage,
  loadProductionBatchesPage,
  loadYieldSettingsPage,
  PROCESS_DEFINITION_STEP_PATH,
  PROCESS_DEFINITIONS_PATH,
  PRODUCTION_PERMISSIONS,
} from '../modules/production';
import { loadPurchaseOrdersPage, loadRequisitionsPage, PURCHASING_PERMISSIONS } from '../modules/purchasing';
import {
  loadBatchReleasePage,
  loadDeviationDetailPage,
  loadDeviationsPage,
  QUALITY_ASSURANCE_PERMISSIONS,
} from '../modules/quality-assurance';
import {
  loadOosDetailPage,
  loadOosListPage,
  loadQcLotWorkbenchPage,
  loadQcQueuePage,
  QUALITY_CONTROL_PERMISSIONS,
} from '../modules/quality-control';
import { loadTraceabilityPage, TRACEABILITY_PERMISSIONS } from '../modules/traceability';
import { loadGoodsReceiptsPage, RECEIVING_PERMISSIONS } from '../modules/receiving';
import { loadAuditTrailPage, loadStatusSetsPage, WORKFLOW_PERMISSIONS } from '../modules/workflow';
import { integerSearchParam, isSearchFlagOn } from '../shared/ids';

function appPage<T extends Record<E, unknown>, E extends string>(
  parent: AnyRoute,
  path: string,
  permission: string,
  loader: () => Promise<T>,
  exportName: E,
  routeOpts?: {
    readonly validateSearch?: (search: Record<string, unknown>) => Record<string, unknown>;
    readonly beforeLoad?: (opts: { params: Record<string, string> }) => void;
  },
) {
  return createRoute({
    getParentRoute: () => parent,
    path,
    staticData: { permission },
    ...(routeOpts?.validateSearch === undefined ? {} : { validateSearch: routeOpts.validateSearch }),
    ...(routeOpts?.beforeLoad === undefined ? {} : { beforeLoad: routeOpts.beforeLoad }),
    component: lazyRouteComponent(
      loader as () => Promise<Record<string, (props: Record<string, never>) => unknown>>,
      exportName,
    ),
  });
}

export function createAppPages(parent: AnyRoute) {
  // prettier-ignore
  return [
    appPage(parent, '/reference/units', REFERENCE_PERMISSIONS.unitsView, loadUnitsPage, 'UnitsPage'),
    appPage(parent, '/settings/number-series', REFERENCE_ADMIN_PERMISSIONS.seriesView, loadNumberSeriesPage, 'NumberSeriesPage'),
    appPage(parent, '/settings/lookups', REFERENCE_ADMIN_PERMISSIONS.lookupsView, loadLookupsPage, 'LookupsPage'),
    appPage(parent, '/settings/unit-conversions', REFERENCE_ADMIN_PERMISSIONS.unitsManage, loadUnitConversionsPage, 'UnitConversionsPage'),
    appPage(parent, '/settings/users', IDENTITY_PERMISSIONS.usersView, loadUsersPage, 'UsersPage'),
    appPage(parent, '/settings/roles', IDENTITY_PERMISSIONS.rolesView, loadRolesPage, 'RolesPage'),
    appPage(parent, '/settings/workflow/status-sets', WORKFLOW_PERMISSIONS.statusSetView, loadStatusSetsPage, 'StatusSetsPage'),
    appPage(parent, '/settings/audit-trail', WORKFLOW_PERMISSIONS.auditView, loadAuditTrailPage, 'AuditTrailPage'),
    appPage(parent, '/master-data/items', MASTER_DATA_PERMISSIONS.itemView, loadItemsPage, 'ItemsPage'),
    appPage(parent, '/master-data/products', MASTER_DATA_PERMISSIONS.productView, loadProductsPage, 'ProductsPage', {
      validateSearch: (search: Record<string, unknown>) =>
        typeof search['search'] === 'string' ? { search: search['search'] } : {},
    }),
    appPage(parent, '/master-data/boms', MASTER_DATA_PERMISSIONS.bomView, loadBomsPage, 'BomsPage'),
    appPage(parent, '/master-data/boms/$bomId', MASTER_DATA_PERMISSIONS.bomView, loadBomDetailPage, 'BomDetailPage'),
    appPage(parent, '/master-data/suppliers', MASTER_DATA_PERMISSIONS.supplierView, loadSuppliersPage, 'SuppliersPage'),
    appPage(parent, '/master-data/approved-sources', MASTER_DATA_PERMISSIONS.supplierView, loadApprovedSourcesPage, 'ApprovedSourcesPage'),
    appPage(parent, '/master-data/specs', MASTER_DATA_PERMISSIONS.specView, loadSpecsPage, 'SpecsPage'),
    appPage(parent, '/master-data/customers', MASTER_DATA_PERMISSIONS.customerView, loadCustomersPage, 'CustomersPage'),
    appPage(parent, '/master-data/processes', PRODUCTION_PERMISSIONS.batchView, loadProcessDefinitionsPage, 'ProcessDefinitionsPage', {
      beforeLoad: () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router redirect is thrown by design
        throw redirect({ to: PROCESS_DEFINITIONS_PATH });
      },
    }),
    appPage(parent, '/master-data/processes/$stepId', PRODUCTION_PERMISSIONS.batchView, loadProcessDefinitionsPage, 'ProcessDefinitionsPage', {
      beforeLoad: ({ params }) => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router redirect is thrown by design
        throw redirect({ to: PROCESS_DEFINITION_STEP_PATH, params: { stepId: params['stepId'] } });
      },
    }),
    appPage(parent, '/planning/sales-history', PLANNING_PERMISSIONS.salesView, loadSalesHistoryPage, 'SalesHistoryPage'),
    appPage(parent, '/planning/parameters', PLANNING_PERMISSIONS.parameterManage, loadPlanningParametersPage, 'PlanningParametersPage'),
    appPage(parent, '/planning/forecasts/workbench', PLANNING_PERMISSIONS.forecastView, loadForecastWorkbenchPage, 'ForecastWorkbenchPage'),
    appPage(parent, '/planning/forecasts', PLANNING_PERMISSIONS.forecastView, loadForecastsPage, 'ForecastsPage'),
    appPage(parent, '/planning/demand-signals', PLANNING_PERMISSIONS.forecastView, loadDemandSignalsPage, 'DemandSignalsPage'),
    appPage(parent, '/planning/mps', PLANNING_PERMISSIONS.mpsView, loadMpsListPage, 'MpsListPage'),
    appPage(parent, '/planning/mps/$mpsId', PLANNING_PERMISSIONS.mpsView, loadMpsDetailPage, 'MpsDetailPage'),
    appPage(parent, '/planning/planned-batches', PLANNING_PERMISSIONS.batchView, loadPlannedBatchesPage, 'PlannedBatchesPage'),
    appPage(parent, '/planning/mrp', MRP_PERMISSIONS.runView, loadMrpRunsPage, 'MrpRunsPage', {
      beforeLoad: () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router redirect is thrown by design
        throw redirect({ to: '/mrp/runs' });
      },
    }),
    appPage(parent, '/mrp/runs', MRP_PERMISSIONS.runView, loadMrpRunsPage, 'MrpRunsPage'),
    appPage(parent, '/mrp/runs/$runId', MRP_PERMISSIONS.runView, loadMrpRunResultsPage, 'MrpRunResultsPage'),
    appPage(parent, '/purchasing/requisitions', PURCHASING_PERMISSIONS.requisitionView, loadRequisitionsPage, 'RequisitionsPage', {
      validateSearch: (search) => {
        const id = integerSearchParam(search, 'id');
        return id === undefined ? {} : { id };
      },
    }),
    appPage(parent, '/purchasing/requisitions/$id', PURCHASING_PERMISSIONS.requisitionView, loadRequisitionsPage, 'RequisitionsPage', {
      beforeLoad: ({ params }) => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router redirect is thrown by design
        throw redirect({ to: '/purchasing/requisitions', search: { id: params['id'] } } as never);
      },
    }),
    appPage(parent, '/purchasing/orders', PURCHASING_PERMISSIONS.orderView, loadPurchaseOrdersPage, 'PurchaseOrdersPage', {
      validateSearch: (search) => {
        const id = integerSearchParam(search, 'id');
        return id === undefined ? {} : { id };
      },
    }),
    appPage(parent, '/receiving/grns', RECEIVING_PERMISSIONS.grnView, loadGoodsReceiptsPage, 'GoodsReceiptsPage', {
      validateSearch: (search: Record<string, unknown>) => {
        const purchaseOrderId = integerSearchParam(search, 'purchaseOrderId');
        const id = integerSearchParam(search, 'id');
        const isNew = isSearchFlagOn(search['new']) ? '1' : undefined;
        return {
          ...(purchaseOrderId === undefined ? {} : { purchaseOrderId }),
          ...(id === undefined ? {} : { id }),
          ...(isNew === undefined ? {} : { new: isNew }),
        };
      },
    }),
    appPage(parent, '/inventory/lots', INVENTORY_PERMISSIONS.lotView, loadLotsPage, 'LotsPage'),
    appPage(parent, '/inventory/lots/$lotId', INVENTORY_PERMISSIONS.lotView, loadLotDetailsPage, 'LotDetailsPage'),
    appPage(parent, '/inventory/locations', INVENTORY_PERMISSIONS.stockView, loadLocationsPage, 'LocationsPage'),
    appPage(parent, '/inventory/stock', INVENTORY_PERMISSIONS.stockView, loadStockReportPage, 'StockReportPage'),
    appPage(parent, '/inventory/opening-balances', INVENTORY_PERMISSIONS.openingPost, loadOpeningBalancePage, 'OpeningBalancePage'),
    appPage(parent, '/inventory/material-requests', INVENTORY_PERMISSIONS.requestView, loadMaterialRequestsPage, 'MaterialRequestsPage'),
    appPage(parent, '/inventory/material-requests/$requestId', INVENTORY_PERMISSIONS.requestView, loadMaterialRequestAllocationPage, 'MaterialRequestAllocationPage'),
    appPage(parent, '/inventory/dispensing', INVENTORY_PERMISSIONS.requestView, loadDispensingPage, 'DispensingPage', {
      validateSearch: (search) => {
        const id = integerSearchParam(search, 'id');
        return id === undefined ? {} : { id };
      },
    }),
    appPage(parent, '/inventory/dispense-settings', INVENTORY_PERMISSIONS.dispenseManage, loadDispenseSettingsPage, 'DispenseSettingsPage'),
    appPage(parent, '/quality-control/queue', QUALITY_CONTROL_PERMISSIONS.sampleManage, loadQcQueuePage, 'QcQueuePage'),
    appPage(parent, '/quality-control/lots/$lotId', QUALITY_CONTROL_PERMISSIONS.sampleManage, loadQcLotWorkbenchPage, 'QcLotWorkbenchPage'),
    appPage(parent, '/quality-control/oos', QUALITY_CONTROL_PERMISSIONS.oosView, loadOosListPage, 'OosListPage'),
    appPage(parent, '/quality-control/oos/$oosId', QUALITY_CONTROL_PERMISSIONS.oosView, loadOosDetailPage, 'OosDetailPage'),
    appPage(parent, PROCESS_DEFINITIONS_PATH, PRODUCTION_PERMISSIONS.batchView, loadProcessDefinitionsPage, 'ProcessDefinitionsPage'),
    appPage(parent, PROCESS_DEFINITION_STEP_PATH, PRODUCTION_PERMISSIONS.batchView, loadProcessDefinitionsPage, 'ProcessDefinitionsPage'),
    appPage(parent, '/production/yield-settings', PRODUCTION_PERMISSIONS.yieldManage, loadYieldSettingsPage, 'YieldSettingsPage'),
    appPage(parent, '/production/batches', PRODUCTION_PERMISSIONS.batchView, loadProductionBatchesPage, 'ProductionBatchesPage'),
    appPage(parent, '/production/batches/$batchId', PRODUCTION_PERMISSIONS.batchView, loadProductionBatchFilePage, 'ProductionBatchFilePage'),
    appPage(parent, '/ipqc/queue', IPQC_PERMISSIONS.decisionView, loadIpqcQueuePage, 'IpqcQueuePage'),
    appPage(parent, '/ipqc/decisions', IPQC_PERMISSIONS.decisionView, loadIpqcDecisionsPage, 'IpqcDecisionsPage'),
    appPage(parent, '/ipqc/outcome-effects', IPQC_PERMISSIONS.decisionView, loadOutcomeEffectsPage, 'OutcomeEffectsPage'),
    appPage(parent, '/finished-goods/lots', FINISHED_GOODS_PERMISSIONS.lotView, loadFgLotsPage, 'FgLotsPage', {
      validateSearch: (search) => {
        const id = integerSearchParam(search, 'id');
        return id === undefined ? {} : { id };
      },
    }),
    appPage(parent, '/finished-goods/lots/$lotId', FINISHED_GOODS_PERMISSIONS.lotView, loadFgLotsPage, 'FgLotsPage'),
    appPage(parent, '/finished-goods/exit-requests', FINISHED_GOODS_PERMISSIONS.exitView, loadExitRequestsPage, 'ExitRequestsPage'),
    appPage(parent, '/finished-goods/delivery-notes', FINISHED_GOODS_PERMISSIONS.exitView, loadDeliveryNotesPage, 'DeliveryNotesPage'),
    appPage(parent, '/finished-goods/exit-requests/$exitRequestId', FINISHED_GOODS_PERMISSIONS.exitView, loadExitRequestDetailPage, 'ExitRequestDetailPage'),
    appPage(parent, '/finished-goods/delivery-notes/$deliveryNoteId', FINISHED_GOODS_PERMISSIONS.exitView, loadDeliveryNotePage, 'DeliveryNotePage'),
    appPage(parent, '/quality-assurance/deviations', QUALITY_ASSURANCE_PERMISSIONS.deviationView, loadDeviationsPage, 'DeviationsPage'),
    appPage(parent, '/quality-assurance/deviations/$deviationId', QUALITY_ASSURANCE_PERMISSIONS.deviationView, loadDeviationDetailPage, 'DeviationDetailPage'),
    appPage(parent, '/quality-assurance/release/$batchId', QUALITY_ASSURANCE_PERMISSIONS.batchRelease, loadBatchReleasePage, 'BatchReleasePage'),
    appPage(parent, '/traceability', TRACEABILITY_PERMISSIONS.view, loadTraceabilityPage, 'TraceabilityPage'),
  ];
}
