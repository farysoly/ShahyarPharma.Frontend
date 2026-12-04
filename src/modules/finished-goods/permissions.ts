// Permission codes (FinishedGoods area) for UI gating only; the server stays authoritative.
export const FINISHED_GOODS_PERMISSIONS = {
  lotView: 'FinishedGoods.Lot.View',
  exitView: 'FinishedGoods.Exit.View',
  exitManage: 'FinishedGoods.Exit.Manage',
  exitApprove: 'FinishedGoods.Exit.Approve',
  deliveryManage: 'FinishedGoods.Delivery.Manage',
  deliveryVerify: 'FinishedGoods.Delivery.Verify',
  allocationOverride: 'FinishedGoods.Allocation.Override',
} as const;

export const FG_LOT_ENTITY = 'FinishedGoods.Lot';

export const EXIT_REQUEST_ENTITY = 'FinishedGoods.ExitRequest';

export const DELIVERY_NOTE_ENTITY = 'FinishedGoods.DeliveryNote';
