// Permission codes (WorkflowPermissions / Compliance) for UI gating only.
export const WORKFLOW_PERMISSIONS = {
  statusSetView: 'Workflow.StatusSet.View',
  statusSetManage: 'Workflow.StatusSet.Manage',
  historyView: 'Workflow.History.View',
  auditView: 'Compliance.Audit.View',
} as const;

/** Audit/provenance entity name of a status set (MVP 1.0). */
export const STATUS_SET_ENTITY = 'Workflow.StatusSet';

/**
 * Business entity types → permission required to read wf history.
 * Must stay aligned with ShahyarPharma.Core.Contracts.Workflow.WorkflowHistoryEntityPermissions (see scripts/workflow-permissions-contract.mjs).
 */
export const HISTORY_VIEW_BY_ENTITY_TYPE: Readonly<Record<string, string>> = {
  'MasterData.Bom': 'MasterData.Bom.View',
  'MasterData.ApprovedSource': 'MasterData.Supplier.View',
  'MasterData.Spec': 'MasterData.Spec.View',
  'Planning.MpsVersion': 'Planning.Mps.View',
  'Planning.PlannedBatch': 'Planning.Batch.View',
  // B35 / WorkflowHistoryEntityPermissions — literal codes (no import from mrp/purchasing modules).
  'Mrp.MrpRun': 'Mrp.Run.View',
  'Purchasing.PurchaseRequisition': 'Purchasing.Requisition.View',
  'Purchasing.PurchaseOrder': 'Purchasing.Order.View',
  // B45 / WorkflowHistoryEntityPermissions — literal codes (no import from receiving/inventory/quality-control).
  'Receiving.GoodsReceipt': 'Receiving.Grn.View',
  'Inventory.Lot': 'Inventory.Lot.View',
  // B36 / WorkflowHistoryEntityPermissions — literal code (no import from inventory module).
  'Inventory.MaterialRequest': 'Inventory.Request.View',
  'QualityControl.Oos': 'QualityControl.Oos.View',
  // B43 / WorkflowHistoryEntityPermissions — literal codes (no import from ipqc/finished-goods modules).
  'Ipqc.Decision': 'Ipqc.Decision.View',
  'FinishedGoods.Lot': 'FinishedGoods.Lot.View',
  // B34 / WorkflowHistoryEntityPermissions — literal codes (no import from quality-assurance/finished-goods modules).
  'QualityAssurance.Deviation': 'QualityAssurance.Deviation.View',
  'FinishedGoods.ExitRequest': 'FinishedGoods.Exit.View',
  'FinishedGoods.DeliveryNote': 'FinishedGoods.Exit.View',
};

export function canViewWorkflowHistory(permissions: ReadonlySet<string>, entityType: string): boolean {
  const entityPermission = HISTORY_VIEW_BY_ENTITY_TYPE[entityType];
  return (
    permissions.has(WORKFLOW_PERMISSIONS.historyView) &&
    entityPermission !== undefined &&
    permissions.has(entityPermission)
  );
}
