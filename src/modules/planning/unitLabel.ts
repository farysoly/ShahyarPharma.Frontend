export function unitLabel(
  unitNameFa: string | null | undefined,
  unitCode: string | null | undefined,
): string {
  if (unitNameFa !== null && unitNameFa !== undefined && unitNameFa !== '') return unitNameFa;
  if (unitCode !== null && unitCode !== undefined && unitCode !== '') return unitCode;
  return '';
}
