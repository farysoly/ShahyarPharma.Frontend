import { formatDecimal, formatInteger } from '@shahyar/lib';

import { qtyNumber } from '../../shared/qty';

export { qtyNumber } from '../../shared/qty';

export function qtyDisplay(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  return formatDecimal(value);
}

/** Planning quantities on the matrix: whole units, Persian digits. */
export function wholeQtyDisplay(value: string | null | undefined): string {
  const n = qtyNumber(value);
  if (n === null) return value === null || value === undefined || value === '' ? '—' : formatDecimal(value);
  return formatInteger(Math.round(n));
}

export function pctDisplay(value: string | null | undefined): string {
  const shown = qtyDisplay(value);
  return shown === '—' ? shown : `${shown}٪`;
}

/** WAPE/bias stored as 0–1 ratio; show as percent. Values already in 0–100 stay as-is. */
export function ratioPctDisplay(value: string | null | undefined): string {
  const n = qtyNumber(value);
  if (n === null) return '—';
  const pct = Math.abs(n) <= 1 ? n * 100 : n;
  return `${formatInteger(Math.round(pct))}٪`;
}
