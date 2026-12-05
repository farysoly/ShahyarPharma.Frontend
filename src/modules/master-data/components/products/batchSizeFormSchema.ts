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

export const batchSizeFormSchema = z.object({
  quantity: z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT),
  unitId: z.string(),
  expectedYieldPct: optionalDecimal,
  isDefault: z.boolean(),
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const batchSizeEditFormSchema = batchSizeFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type BatchSizeForm = z.infer<typeof batchSizeFormSchema>;
