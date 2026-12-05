import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  DECIMAL_PATTERN,
  INVALID_FORMAT,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

const optionalDecimal = z
  .string()
  .refine((v) => v.trim() === '' || DECIMAL_PATTERN.test(v.trim()), INVALID_FORMAT);

export const bomFormSchema = z.object({
  itemId: z.string().trim().min(1, REQUIRED),
  baseQuantity: optionalDecimal,
  unitId: z.string(),
  effectiveFrom: z.string(),
  dataSourceCode: z.string(),
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const bomEditFormSchema = bomFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type BomForm = z.infer<typeof bomFormSchema>;
