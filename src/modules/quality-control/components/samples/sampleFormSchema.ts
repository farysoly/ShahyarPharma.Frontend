import { z } from 'zod';

import { parseCountInteger } from '../../../../shared/qty';
import { DECIMAL_PATTERN, INVALID_FORMAT, REQUIRED } from '../../formText';

const QTY_MUST_BE_INTEGER = 'error:inventory.sample.qty_must_be_integer';

export function sampleQtySchema(countable: boolean) {
  if (!countable) {
    return z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT);
  }
  return z
    .string()
    .trim()
    .min(1, REQUIRED)
    .refine((value) => {
      const n = parseCountInteger(value);
      return n !== null && n >= 1;
    }, QTY_MUST_BE_INTEGER);
}

export function sampleQtyError(qty: string, countable: boolean): string | undefined {
  if (qty.trim() === '') return undefined;
  const parsed = sampleQtySchema(countable).safeParse(qty);
  if (parsed.success) return undefined;
  return parsed.error.issues[0]?.message;
}
