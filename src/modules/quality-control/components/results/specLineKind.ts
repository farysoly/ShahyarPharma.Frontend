export function isDescriptiveSpecLine(
  minValue: string | null | undefined,
  maxValue: string | null | undefined,
): boolean {
  return (minValue === null || minValue === undefined) && (maxValue === null || maxValue === undefined);
}
