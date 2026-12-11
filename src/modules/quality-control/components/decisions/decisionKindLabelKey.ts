export function decisionKindLabelKey(decision: string | null | undefined): string | null {
  if (decision === 'RELEASE') {
    return 'qc.decision.release';
  }

  if (decision === 'REJECT') {
    return 'qc.decision.reject';
  }

  return null;
}
