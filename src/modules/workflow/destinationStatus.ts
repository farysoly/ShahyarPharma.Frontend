/** Maps TransitionView.code (e.g. DRAFT_TO_REVIEW) to the destination status the API expects as toStatus. */
export function destinationStatus(transitionCode: string): string {
  const marker = '_TO_';
  const index = transitionCode.lastIndexOf(marker);
  return index < 0 ? transitionCode : transitionCode.slice(index + marker.length);
}
