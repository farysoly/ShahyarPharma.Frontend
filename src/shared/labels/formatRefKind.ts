import { formatInteger } from '@shahyar/lib';

/** Persian ref-kind label, then document number (Latin) or numeric id. */
export function formatRefKind(kindLabel: string, refId: number, refNumber?: string | null): string {
  const number = refNumber?.trim();
  if (number !== undefined && number !== '') {
    return `${kindLabel} ${number}`;
  }
  return `${kindLabel} ${formatInteger(refId)}`;
}
