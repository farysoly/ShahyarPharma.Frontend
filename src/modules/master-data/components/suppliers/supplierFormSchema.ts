import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

export const supplierFormSchema = z.object({
  code: z.string().trim().max(50, LENGTH_ERROR),
  name: z.string().trim().min(1, REQUIRED).max(200, LENGTH_ERROR),
  contactName: z.string().trim().max(200, LENGTH_ERROR),
  phone: z.string().trim().max(50, LENGTH_ERROR),
  email: z.string().trim().max(200, LENGTH_ERROR),
  dataSourceCode: z.string(),
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const supplierEditFormSchema = supplierFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type SupplierForm = z.infer<typeof supplierFormSchema>;
