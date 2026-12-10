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
