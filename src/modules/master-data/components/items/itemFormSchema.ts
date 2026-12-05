import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  DECIMAL_PATTERN,
  INTEGER_PATTERN,
  INVALID_FORMAT,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

const optionalDecimal = z
  .string()
  .refine((v) => v.trim() === '' || DECIMAL_PATTERN.test(v.trim()), INVALID_FORMAT);
const optionalInteger = z
  .string()
  .refine((v) => v.trim() === '' || INTEGER_PATTERN.test(v.trim()), INVALID_FORMAT);

export const itemFormSchema = z.object({
  code: z.string().trim().min(1, REQUIRED).max(50, LENGTH_ERROR),
  name: z.string().trim().min(1, REQUIRED).max(200, LENGTH_ERROR),
  itemTypeCode: z.string().trim().min(1, REQUIRED),
  baseUnitId: z.string(),
  materialStateCode: z.string(),
  storageConditionCode: z.string(),
  flags: z.array(z.string()),
  shelfLifeMonths: optionalInteger,
  retestMonths: optionalInteger,
  leadTimeDays: optionalInteger,
  safetyStock: optionalDecimal,
  moq: optionalDecimal,
  dataSourceCode: z.string(),
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const itemEditFormSchema = itemFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type ItemForm = z.infer<typeof itemFormSchema>;
