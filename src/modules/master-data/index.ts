import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { MASTER_DATA_PERMISSIONS } from './permissions';

export const masterDataModule: ModuleDescriptor = {
  key: 'master-data',
  titleFa: 'داده‌های پایه',
};

export const masterDataNav: readonly NavItem[] = [
  { to: '/master-data/items', labelKey: 'nav.masterDataItems', permission: MASTER_DATA_PERMISSIONS.itemView },
  {
    to: '/master-data/products',
    labelKey: 'nav.masterDataProducts',
    permission: MASTER_DATA_PERMISSIONS.productView,
  },
  { to: '/master-data/boms', labelKey: 'nav.masterDataBoms', permission: MASTER_DATA_PERMISSIONS.bomView },
  {
    to: '/master-data/suppliers',
    labelKey: 'nav.masterDataSuppliers',
    permission: MASTER_DATA_PERMISSIONS.supplierView,
  },
  {
    to: '/master-data/approved-sources',
    labelKey: 'nav.masterDataApprovedSources',
    permission: MASTER_DATA_PERMISSIONS.supplierView,
  },
  { to: '/master-data/specs', labelKey: 'nav.masterDataSpecs', permission: MASTER_DATA_PERMISSIONS.specView },
  {
    to: '/master-data/customers',
    labelKey: 'nav.masterDataCustomers',
    permission: MASTER_DATA_PERMISSIONS.customerView,
  },
];

export { MASTER_DATA_PERMISSIONS } from './permissions';
export { masterDataI18nKeys } from './i18n-keys';

export const loadItemsPage = () => import('./pages/ItemsPage');
export const loadProductsPage = () => import('./pages/ProductsPage');
export const loadBomsPage = () => import('./pages/BomsPage');
export const loadBomDetailPage = () => import('./pages/BomDetailPage');
export const loadSuppliersPage = () => import('./pages/SuppliersPage');
export const loadApprovedSourcesPage = () => import('./pages/ApprovedSourcesPage');
export const loadSpecsPage = () => import('./pages/SpecsPage');
export const loadCustomersPage = () => import('./pages/CustomersPage');
