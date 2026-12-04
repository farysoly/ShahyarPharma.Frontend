import type { ModuleDescriptor, NavItem } from '@shahyar/lib';

import { RECEIVING_PERMISSIONS } from './permissions';

export const receivingModule: ModuleDescriptor = {
  key: 'receiving',
  titleFa: 'ورود کالا',
};

export const receivingNav: readonly NavItem[] = [
  { to: '/receiving/grns', labelKey: 'nav.receivingGrns', permission: RECEIVING_PERMISSIONS.grnView },
];

export { RECEIVING_PERMISSIONS, GOODS_RECEIPT_ENTITY } from './permissions';
export { receivingI18nKeys } from './i18n-keys';
export const loadGoodsReceiptsPage = () => import('./pages/GoodsReceiptsPage');
