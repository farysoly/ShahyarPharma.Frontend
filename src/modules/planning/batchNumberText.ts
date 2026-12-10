/** Empty batch numbers are expected while the current status is still the initial one. */
export function batchNumberText(
  t: (key: string) => string,
  batchNumber: string | null | undefined,
  isInitial: boolean,
): string {
  const number = batchNumber?.trim() ?? '';
  if (number !== '') return number;
  return isInitial ? t('planning.batchNumber.afterFirm') : '—';
}

export function isInitialStatus(
  statuses: readonly { readonly code: string; readonly isInitial: boolean }[],
  statusCode: string,
): boolean {
  return statuses.find((row) => row.code === statusCode)?.isInitial === true;
}
