import { formatDecimal } from '@shahyar/lib';

/** Quantity with the Persian unit name when the API sent one. */
export function formatQtyWithUnit(qty: string, unitName: string | null | undefined): string {
  const n = formatDecimal(qty);
  const unit = unitName?.trim() ?? '';
  return unit === '' ? n : `${n} ${unit}`;
}

/** Convert an API decimal string to a finite number for charts and rounding. */
export function qtyNumber(value: string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

const QTY_SCALE = 6;
const QTY_SCALE_FACTOR = 10n ** BigInt(QTY_SCALE);

function toScaled(value: string): bigint | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const dot = unsigned.indexOf('.');
  const wholeRaw = dot < 0 ? unsigned : unsigned.slice(0, dot);
  const fracRaw = dot < 0 ? '' : unsigned.slice(dot + 1);
  if (wholeRaw === '' || !/^\d+$/.test(wholeRaw) || !/^\d*$/.test(fracRaw)) return null;
  const frac = `${fracRaw}000000`.slice(0, QTY_SCALE);
  const scaled = BigInt(wholeRaw) * QTY_SCALE_FACTOR + BigInt(frac);
  return negative ? -scaled : scaled;
}

function fromScaled(value: bigint): string {
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const whole = abs / QTY_SCALE_FACTOR;
  const frac = abs % QTY_SCALE_FACTOR;
  const fracStr = frac.toString().padStart(QTY_SCALE, '0').replace(/0+$/, '');
  const body = fracStr === '' ? whole.toString() : `${whole.toString()}.${fracStr}`;
  return negative ? `-${body}` : body;
}

/** Subtract two API decimal strings with fixed scale (no binary floating point). */
export function qtySubtract(left: string, right: string): string {
  const a = toScaled(left);
  const b = toScaled(right);
  if (a === null || b === null) return '0';
  return fromScaled(a - b);
}

/** Compare two API decimal strings with fixed scale. Null if either is not a decimal. */
export function qtyCompare(left: string, right: string): -1 | 0 | 1 | null {
  const a = toScaled(left);
  const b = toScaled(right);
  if (a === null || b === null) return null;
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

const PERSIAN_ZERO = 0x06f0;
const ARABIC_ZERO = 0x0660;

export const MAX_COUNT_VALUE = 1_000_000_000;

/** Whole count only: Persian/Arabic digits allowed; decimal or grouping separators are rejected (not stripped). */
export function parseCountInteger(value: string, maxValue?: number): number | null {
  const trimmed = value.trim();
  if (trimmed === '') {
    return null;
  }

  let latin = '';
  for (const ch of trimmed) {
    const code = ch.charCodeAt(0);
    if (code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9) {
      latin += String.fromCharCode(48 + code - PERSIAN_ZERO);
    } else if (code >= ARABIC_ZERO && code <= ARABIC_ZERO + 9) {
      latin += String.fromCharCode(48 + code - ARABIC_ZERO);
    } else {
      latin += ch;
    }
  }

  if (!/^[0-9]{1,15}$/.test(latin)) {
    return null;
  }

  const n = Number.parseInt(latin, 10);
  if (maxValue !== undefined && n > maxValue) {
    return null;
  }

  return n;
}
