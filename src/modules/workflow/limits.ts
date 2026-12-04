/** Mirrors ShahyarPharma.Core.Domain.Workflow.WorkflowLimits (UI validation only; server is authoritative). */
export const WORKFLOW_LIMITS = {
  codeMaxLength: 30,
  nameMaxLength: 100,
  entityTypeMaxLength: 100,
  colorMaxLength: 20,
  historyReasonMaxLength: 500,
  /** Audit / command changeReason (C0 §9-1, matches AuditLimits.ChangeReasonMaxLength). */
  changeReasonMaxLength: 500,
  changeReasonMinLength: 5,
  permissionCodeMaxLength: 100,
  codePattern: /^[a-z][a-z0-9_]{0,29}$/,
  statusCodePattern: /^[A-Z][A-Z0-9_]{0,29}$/,
  transitionCodePattern: /^[A-Z][A-Z0-9_]{0,29}$/,
  statusColorPattern: /^(gray|slate|blue|green|yellow|orange|red|purple|#[0-9A-Fa-f]{6})$/,
} as const;

export const WORKFLOW_SYSTEM_MEANINGS = ['RELEASED', 'QUARANTINE', 'REJECTED', 'HOLD', 'CONSUMED'] as const;

export const WORKFLOW_STATUS_COLORS = [
  'gray',
  'slate',
  'blue',
  'green',
  'yellow',
  'orange',
  'red',
  'purple',
] as const;
