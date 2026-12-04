// Permission codes (Ipqc area) for UI gating only; the server stays authoritative.
export const IPQC_PERMISSIONS = {
  decisionView: 'Ipqc.Decision.View',
  decisionDecide: 'Ipqc.Decision.Decide',
  effectManage: 'Ipqc.Effect.Manage',
} as const;

export const IPQC_DECISION_ENTITY = 'Ipqc.Decision';
