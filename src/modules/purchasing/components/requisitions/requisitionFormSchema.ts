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

export const requisitionLineSchema = z.object({
  clientKey: z.string().min(1),
  itemId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  qty: z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT),
  unitId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  needByDate: z.string().trim().min(1, REQUIRED),
  suggestedSupplierId: z
    .string()
    .refine((v) => v.trim() === '' || INTEGER_PATTERN.test(v.trim()), INVALID_FORMAT),
});

export const requisitionFormSchema = z.object({
  lines: z.array(requisitionLineSchema).min(1, REQUIRED),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const requisitionEditFormSchema = requisitionFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type RequisitionForm = z.infer<typeof requisitionFormSchema>;
export type RequisitionLineForm = z.infer<typeof requisitionLineSchema>;

export const emptyRequisitionLine = (): RequisitionLineForm => ({
  clientKey: crypto.randomUUID(),
  itemId: '',
  qty: '',
  unitId: '',
  needByDate: '',
  suggestedSupplierId: '',
});
