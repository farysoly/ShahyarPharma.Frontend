/** Display for blank grid cells (never leave a numeric/text cell empty). */
export function emptyCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string' && value.trim() === '') return '—';
  return String(value);
}
