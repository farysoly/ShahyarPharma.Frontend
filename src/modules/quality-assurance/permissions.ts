// Permission codes (QualityAssurance area) for UI gating only; the server stays authoritative.
export const QUALITY_ASSURANCE_PERMISSIONS = {
  deviationView: 'QualityAssurance.Deviation.View',
  deviationManage: 'QualityAssurance.Deviation.Manage',
  deviationClose: 'QualityAssurance.Deviation.Close',
  batchRelease: 'QualityAssurance.Batch.Release',
  batchReject: 'QualityAssurance.Batch.Reject',
} as const;

export const DEVIATION_ENTITY = 'QualityAssurance.Deviation';
