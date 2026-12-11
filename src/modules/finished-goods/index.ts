import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { FINISHED_GOODS_PERMISSIONS } from './permissions';

export const finishedGoodsModule: ModuleDescriptor = {
  key: 'finished-goods',
  titleFa: 'محصول نهایی',
};

export const finishedGoodsNav: readonly NavItem[] = [
  {
    to: '/finished-goods/lots',
    labelKey: 'nav.finishedGoodsLots',
    permission: FINISHED_GOODS_PERMISSIONS.lotView,
  },
  {
    to: '/finished-goods/exit-requests',
    labelKey: 'nav.fgExitRequests',
    permission: FINISHED_GOODS_PERMISSIONS.exitView,
  },
  {
    to: '/finished-goods/delivery-notes',
    labelKey: 'nav.fgDeliveryNotes',
    permission: FINISHED_GOODS_PERMISSIONS.exitView,
  },
];

export {
  FINISHED_GOODS_PERMISSIONS,
  FG_LOT_ENTITY,
  EXIT_REQUEST_ENTITY,
  DELIVERY_NOTE_ENTITY,
} from './permissions';
export { finishedGoodsMessages } from './i18n-keys';
export { FINISHED_GOODS_KEY } from './queryKeys';

export const loadFgLotsPage = () => import('./pages/FgLotsPage');
export const loadExitRequestsPage = () => import('./pages/ExitRequestsPage');
export const loadExitRequestDetailPage = () => import('./pages/ExitRequestDetailPage');
export const loadDeliveryNotesPage = () => import('./pages/DeliveryNotesPage');
export const loadDeliveryNotePage = () => import('./pages/DeliveryNotePage');
