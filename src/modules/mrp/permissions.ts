// Permission codes (Mrp area) for UI gating only; the server stays authoritative.
export const MRP_PERMISSIONS = {
  runView: 'Mrp.Run.View',
  runExecute: 'Mrp.Run.Execute',
  runConfirm: 'Mrp.Run.Confirm',
} as const;

export const MRP_RUN_ENTITY = 'Mrp.MrpRun';
