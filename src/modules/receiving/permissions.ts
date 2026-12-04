// Permission codes (Receiving area) for UI gating only; the server stays authoritative.
export const RECEIVING_PERMISSIONS = {
  grnView: 'Receiving.Grn.View',
  grnManage: 'Receiving.Grn.Manage',
  grnPost: 'Receiving.Grn.Post',
} as const;

export const GOODS_RECEIPT_ENTITY = 'Receiving.GoodsReceipt';
