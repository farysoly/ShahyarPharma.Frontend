// Permission codes (Purchasing area) for UI gating only; the server stays authoritative.
export const PURCHASING_PERMISSIONS = {
  requisitionView: 'Purchasing.Requisition.View',
  requisitionManage: 'Purchasing.Requisition.Manage',
  requisitionApprove: 'Purchasing.Requisition.Approve',
  orderView: 'Purchasing.Order.View',
  orderManage: 'Purchasing.Order.Manage',
  orderApprove: 'Purchasing.Order.Approve',
  orderSend: 'Purchasing.Order.Send',
} as const;

export const PURCHASE_REQUISITION_ENTITY = 'Purchasing.PurchaseRequisition';
export const PURCHASE_ORDER_ENTITY = 'Purchasing.PurchaseOrder';
