import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  INTEGER_PATTERN,
  INVALID_FORMAT,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

const optionalInteger = z
  .string()
  .refine((v) => v.trim() === '' || INTEGER_PATTERN.test(v.trim()), INVALID_FORMAT);

export const productFormSchema = z.object({
  packagingTypeCode: z.string(),
  perPrimary: optionalInteger,
  primaryPerCarton: optionalInteger,
  cartonPerMaster: optionalInteger,
  minShelfLifeForDispatchMonths: optionalInteger,
  batchCodeToken: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(20, LENGTH_ERROR)
    .regex(/^[A-Z0-9-]+$/, { error: 'masterData.product.batchCodeTokenPattern' }),
  categoryCode: z.string(),
  changeReason: z.string().trim().min(1, REQUIRED).max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const productEditFormSchema = productFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type ProductForm = z.infer<typeof productFormSchema>;
