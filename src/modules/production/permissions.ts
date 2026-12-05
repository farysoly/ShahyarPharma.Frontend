// Permission codes (Production area) for UI gating only; the server stays authoritative.
export const PRODUCTION_PERMISSIONS = {
  definitionManage: 'Production.Definition.Manage',
  batchView: 'Production.Batch.View',
  batchExecute: 'Production.Batch.Execute',
  batchVerify: 'Production.Batch.Verify',
  holdManage: 'Production.Hold.Manage',
  yieldManage: 'Production.Yield.Manage',
} as const;

export const PRODUCTION_BATCH_ENTITY = 'Planning.PlannedBatch';
