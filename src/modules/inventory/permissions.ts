// Permission codes (Inventory area) for UI gating only; the server stays authoritative.
export const INVENTORY_PERMISSIONS = {
  lotView: 'Inventory.Lot.View',
  locationManage: 'Inventory.Location.Manage',
  stockView: 'Inventory.Stock.View',
  stockMove: 'Inventory.Stock.Move',
  openingPost: 'Inventory.Opening.Post',
  requestView: 'Inventory.Request.View',
  requestManage: 'Inventory.Request.Manage',
  allocationOverride: 'Inventory.Allocation.Override',
  dispensePerform: 'Inventory.Dispense.Perform',
  dispenseVerify: 'Inventory.Dispense.Verify',
  dispenseManage: 'Inventory.Dispense.Manage',
} as const;

export const LOT_ENTITY = 'Inventory.Lot';

export const MATERIAL_REQUEST_ENTITY = 'Inventory.MaterialRequest';
