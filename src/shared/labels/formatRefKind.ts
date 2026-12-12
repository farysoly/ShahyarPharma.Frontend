/** Persian ref-kind label, then document number (Latin) when present. */
export function formatRefKind(kindLabel: string, refNumber?: string | null): string {
  const number = refNumber?.trim();
  if (number !== undefined && number !== '') {
    return `${kindLabel} ${number}`;
  }
  return kindLabel;
}
