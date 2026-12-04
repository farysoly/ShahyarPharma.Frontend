import {
  receivingCreateGoodsReceipt,
  receivingGetGoodsReceipt,
  receivingListGoodsReceipts,
  receivingPostGoodsReceipt,
  receivingTransitionGoodsReceipt,
  receivingUpdateGoodsReceipt,
} from '../../../shared/api/generated/endpoints';

/** @api-client receiving_listGoodsReceipts */
export const listGrns = receivingListGoodsReceipts;
/** @api-client receiving_getGoodsReceipt */
export const getGrn = receivingGetGoodsReceipt;
/** @api-client receiving_createGoodsReceipt */
export const createGrn = receivingCreateGoodsReceipt;
/** @api-client receiving_updateGoodsReceipt */
export const updateGrn = receivingUpdateGoodsReceipt;
/** @api-client receiving_postGoodsReceipt */
export const postGrn = receivingPostGoodsReceipt;
/** @api-client receiving_transitionGoodsReceipt */
export const transitionGrn = receivingTransitionGoodsReceipt;
