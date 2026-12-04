// Permission codes (Quality Control area) for UI gating only; the server stays authoritative.
export const QUALITY_CONTROL_PERMISSIONS = {
  sampleManage: 'QualityControl.Sample.Manage',
  resultEnter: 'QualityControl.Result.Enter',
  lotRelease: 'QualityControl.Lot.Release',
  lotReject: 'QualityControl.Lot.Reject',
  oosView: 'QualityControl.Oos.View',
  oosManage: 'QualityControl.Oos.Manage',
  oosClose: 'QualityControl.Oos.Close',
} as const;

export const OOS_ENTITY = 'QualityControl.Oos';
