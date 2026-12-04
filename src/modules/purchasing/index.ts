import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { PURCHASING_PERMISSIONS } from './permissions';

export const purchasingModule: ModuleDescriptor = {
  key: 'purchasing',
  titleFa: 'خرید',
};

export const purchasingNav: readonly NavItem[] = [
  {
    to: '/purchasing/requisitions',
    labelKey: 'nav.purchasingRequisitions',
    permission: PURCHASING_PERMISSIONS.requisitionView,
  },
  {
    to: '/purchasing/orders',
    labelKey: 'nav.purchasingOrders',
    permission: PURCHASING_PERMISSIONS.orderView,
  },
];

export { PURCHASING_PERMISSIONS, PURCHASE_REQUISITION_ENTITY, PURCHASE_ORDER_ENTITY } from './permissions';
export { purchasingFaMessages } from './i18n-keys';
export { useCreateRequisitionFromMrp } from './api';
export const loadRequisitionsPage = () => import('./pages/RequisitionsPage');
export const loadPurchaseOrdersPage = () => import('./pages/PurchaseOrdersPage');
