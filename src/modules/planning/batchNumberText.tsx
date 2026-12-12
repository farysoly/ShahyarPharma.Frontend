import type { ReactNode } from 'react';

/** Empty batch numbers are expected while the current status is still the initial one. */
export function batchNumberText(
  t: (key: string) => string,
  batchNumber: string | null | undefined,
  isInitial: boolean,
): ReactNode {
  const number = batchNumber?.trim() ?? '';
  if (number !== '') {
    return (
      <span dir="ltr" className="font-mono">
        {number}
      </span>
    );
  }
  if (isInitial) {
    return (
      <span className="text-sm font-normal text-muted-foreground">{t('planning.batchNumber.afterFirm')}</span>
    );
  }
  return '—';
}

export function isInitialStatus(
  statuses: readonly { readonly code: string; readonly isInitial: boolean }[],
  statusCode: string,
): boolean {
  return statuses.find((row) => row.code === statusCode)?.isInitial === true;
}
