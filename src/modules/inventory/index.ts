import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { INVENTORY_PERMISSIONS } from './permissions';

export const inventoryModule: ModuleDescriptor = {
  key: 'inventory',
  titleFa: 'موجودی و لات‌های مواد',
};

export const inventoryNav: readonly NavItem[] = [
  { to: '/inventory/lots', labelKey: 'nav.inventoryLots', permission: INVENTORY_PERMISSIONS.lotView },
  {
    to: '/inventory/locations',
    labelKey: 'nav.inventoryLocations',
    permission: INVENTORY_PERMISSIONS.stockView,
  },
  { to: '/inventory/stock', labelKey: 'nav.inventoryStock', permission: INVENTORY_PERMISSIONS.stockView },
  {
    to: '/inventory/opening-balances',
    labelKey: 'nav.inventoryOpening',
    permission: INVENTORY_PERMISSIONS.openingPost,
  },
  {
    to: '/inventory/material-requests',
    labelKey: 'nav.inventoryRequests',
    permission: INVENTORY_PERMISSIONS.requestView,
  },
  {
    to: '/inventory/dispensing',
    labelKey: 'nav.inventoryDispensing',
    permission: INVENTORY_PERMISSIONS.requestView,
  },
  {
    to: '/inventory/dispense-settings',
    labelKey: 'nav.inventoryDispenseSettings',
    permission: INVENTORY_PERMISSIONS.dispenseManage,
  },
];

export { INVENTORY_PERMISSIONS, LOT_ENTITY, MATERIAL_REQUEST_ENTITY } from './permissions';
export { inventoryI18nKeys } from './i18n-keys';
export {
  getMaterialRequest,
  listMaterialRequests,
  useLot,
  useLotContainers,
  useMaterialRequest,
  useMaterialRequests,
} from './api';
export { LotLabelPrintButton } from './components/lots/LotLabelPrintButton';

export const loadLotsPage = () => import('./pages/LotsPage');
export const loadLotDetailsPage = () => import('./pages/LotDetailsPage');
export const loadLocationsPage = () => import('./pages/LocationsPage');
export const loadStockReportPage = () => import('./pages/StockReportPage');
export const loadOpeningBalancePage = () => import('./pages/OpeningBalancePage');
export const loadMaterialRequestsPage = () => import('./pages/MaterialRequestsPage');
export const loadMaterialRequestAllocationPage = () => import('./pages/MaterialRequestAllocationPage');
export const loadDispensingPage = () => import('./pages/DispensingPage');
export const loadDispenseSettingsPage = () => import('./pages/DispenseSettingsPage');
