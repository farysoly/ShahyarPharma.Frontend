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
];

export {
  FINISHED_GOODS_PERMISSIONS,
  FG_LOT_ENTITY,
  EXIT_REQUEST_ENTITY,
  DELIVERY_NOTE_ENTITY,
} from './permissions';
export { finishedGoodsMessages } from './i18n-keys';

export const loadFgLotsPage = () => import('./pages/FgLotsPage');
