import {
  finishedGoodsAllocateDeliveryNote,
  finishedGoodsCreateDeliveryNote,
  finishedGoodsCreateExitRequest,
  finishedGoodsGetDeliveryNote,
  finishedGoodsGetExitRequest,
  finishedGoodsGetLot,
  finishedGoodsListLots,
  finishedGoodsPostDeliveryNote,
  finishedGoodsPrintDeliveryNote,
  finishedGoodsSaveDeliveryNoteLines,
  finishedGoodsSearchDeliveryNotes,
  finishedGoodsSearchExitRequests,
  finishedGoodsTransitionExitRequest,
  finishedGoodsUpdateExitRequest,
} from '../../../shared/api/generated/endpoints';

/** @api-client finished_goods_listLots */
export const listFgLots = finishedGoodsListLots;
/** @api-client finished_goods_getLot */
export const getFgLot = finishedGoodsGetLot;
/** @api-client finished_goods_searchExitRequests */
export const listExitRequests = finishedGoodsSearchExitRequests;
/** @api-client finished_goods_getExitRequest */
export const getExitRequest = finishedGoodsGetExitRequest;
/** @api-client finished_goods_createExitRequest */
export const createExitRequest = finishedGoodsCreateExitRequest;
/** @api-client finished_goods_updateExitRequest */
export const updateExitRequest = finishedGoodsUpdateExitRequest;
/** @api-client finished_goods_transitionExitRequest */
export const transitionExitRequest = finishedGoodsTransitionExitRequest;
/** @api-client finished_goods_searchDeliveryNotes */
export const listDeliveryNotes = finishedGoodsSearchDeliveryNotes;
/** @api-client finished_goods_getDeliveryNote */
export const getDeliveryNote = finishedGoodsGetDeliveryNote;
/** @api-client finished_goods_createDeliveryNote */
export const createDeliveryNote = finishedGoodsCreateDeliveryNote;
/** @api-client finished_goods_allocateDeliveryNote */
export const allocateDeliveryNote = finishedGoodsAllocateDeliveryNote;
/** @api-client finished_goods_saveDeliveryNoteLines */
export const saveDeliveryNoteLines = finishedGoodsSaveDeliveryNoteLines;
/** @api-client finished_goods_postDeliveryNote */
export const postDeliveryNote = finishedGoodsPostDeliveryNote;
/** @api-client finished_goods_printDeliveryNote */
export const printDeliveryNote = finishedGoodsPrintDeliveryNote;
