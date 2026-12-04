import {
  purchasingCreatePurchaseOrder,
  purchasingCreatePurchaseOrderFromRequisition,
  purchasingCreatePurchaseRequisition,
  purchasingCreatePurchaseRequisitionFromMrp,
  purchasingGetPurchaseOrder,
  purchasingGetPurchaseRequisition,
  purchasingListPurchaseOrders,
  purchasingListPurchaseRequisitions,
  purchasingPrintPurchaseOrder,
  purchasingTransitionPurchaseOrder,
  purchasingTransitionPurchaseRequisition,
  purchasingUpdatePurchaseOrder,
  purchasingUpdatePurchaseRequisition,
} from '../../../shared/api/generated/endpoints';

/** @api-client purchasing_listPurchaseRequisitions */
export const listRequisitions = purchasingListPurchaseRequisitions;
/** @api-client purchasing_getPurchaseRequisition */
export const getRequisition = purchasingGetPurchaseRequisition;
/** @api-client purchasing_createPurchaseRequisition */
export const createRequisition = purchasingCreatePurchaseRequisition;
/** @api-client purchasing_createPurchaseRequisitionFromMrp */
export const createRequisitionFromMrp = purchasingCreatePurchaseRequisitionFromMrp;
/** @api-client purchasing_updatePurchaseRequisition */
export const updateRequisition = purchasingUpdatePurchaseRequisition;
/** @api-client purchasing_transitionPurchaseRequisition */
export const transitionRequisition = purchasingTransitionPurchaseRequisition;
/** @api-client purchasing_listPurchaseOrders */
export const listOrders = purchasingListPurchaseOrders;
/** @api-client purchasing_getPurchaseOrder */
export const getOrder = purchasingGetPurchaseOrder;
/** @api-client purchasing_createPurchaseOrder */
export const createOrder = purchasingCreatePurchaseOrder;
/** @api-client purchasing_createPurchaseOrderFromRequisition */
export const createOrderFromRequisition = purchasingCreatePurchaseOrderFromRequisition;
/** @api-client purchasing_updatePurchaseOrder */
export const updateOrder = purchasingUpdatePurchaseOrder;
/** @api-client purchasing_transitionPurchaseOrder */
export const transitionOrder = purchasingTransitionPurchaseOrder;
/** @api-client purchasing_printPurchaseOrder */
export const printPurchaseOrder = purchasingPrintPurchaseOrder;
