// Permission codes (MasterData area) for UI gating only; the server stays authoritative.
export const MASTER_DATA_PERMISSIONS = {
  itemView: 'MasterData.Item.View',
  itemManage: 'MasterData.Item.Manage',
  productView: 'MasterData.Product.View',
  productManage: 'MasterData.Product.Manage',
  bomView: 'MasterData.Bom.View',
  bomManage: 'MasterData.Bom.Manage',
  bomApprove: 'MasterData.Bom.Approve',
  formulaView: 'MasterData.Formula.View',
  supplierView: 'MasterData.Supplier.View',
  supplierManage: 'MasterData.Supplier.Manage',
  aslApprove: 'MasterData.Asl.Approve',
  specView: 'MasterData.Spec.View',
  specManage: 'MasterData.Spec.Manage',
  specApprove: 'MasterData.Spec.Approve',
  customerView: 'MasterData.Customer.View',
  customerManage: 'MasterData.Customer.Manage',
  auditView: 'Compliance.Audit.View',
} as const;

export const ITEM_ENTITY = 'MasterData.Item';
export const PRODUCT_ENTITY = 'MasterData.Product';
export const BOM_ENTITY = 'MasterData.Bom';
export const BOM_LINE_ENTITY = 'MasterData.BomLine';
export const SUPPLIER_ENTITY = 'MasterData.Supplier';
export const APPROVED_SOURCE_ENTITY = 'MasterData.ApprovedSource';
export const SPEC_ENTITY = 'MasterData.Spec';
export const CUSTOMER_ENTITY = 'MasterData.Customer';
