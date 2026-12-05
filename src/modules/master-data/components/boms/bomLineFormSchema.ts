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

export const bomLineFormSchema = z.object({
  lineNo: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  componentItemId: z.string().trim().min(1, REQUIRED),
  quantity: optionalDecimal,
  unitId: z.string(),
  qtyBasisCode: z.string(),
  categoryCode: z.string(),
  lineRoleCode: z.string(),
  packLevelCode: z.string(),
  overagePct: optionalDecimal,
  wastePct: optionalDecimal,
  isAssayAdjusted: z.boolean(),
  referenceAssayPct: optionalDecimal,
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

function assayRequired(v: { isAssayAdjusted: boolean; referenceAssayPct: string }) {
  return !v.isAssayAdjusted || v.referenceAssayPct.trim() !== '';
}

export const bomLineFormSchemaWithAssay = bomLineFormSchema.refine(assayRequired, {
  path: ['referenceAssayPct'],
  error: REQUIRED,
});

export const bomLineEditFormSchema = bomLineFormSchema
  .refine(assayRequired, { path: ['referenceAssayPct'], error: REQUIRED })
  .refine((v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH, {
    path: ['changeReason'],
    error: CHANGE_REASON_MIN_ERROR,
  });

export type BomLineForm = z.infer<typeof bomLineFormSchema>;
