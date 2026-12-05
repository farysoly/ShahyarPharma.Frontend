export const TRACE_NODE_LABEL: Readonly<Record<string, string>> = {
  'FinishedGoods.Lot': 'traceability.node.fgLot',
  'Planning.PlannedBatch': 'traceability.node.batch',
  'Inventory.IssueNote': 'traceability.node.issueNote',
  'Inventory.Lot': 'traceability.node.materialLot',
  'Receiving.GoodsReceipt': 'traceability.node.goodsReceipt',
  'Purchasing.PurchaseOrder': 'traceability.node.purchaseOrder',
  'Purchasing.Supplier': 'traceability.node.supplier',
  'FinishedGoods.DeliveryNote': 'traceability.node.deliveryNote',
  'FinishedGoods.Customer': 'traceability.node.customer',
};

export function isHiddenAttribute(key: string): boolean {
  const lower = key.toLowerCase();
  return lower.includes('bom') || lower.includes('formula');
}
