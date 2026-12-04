import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

export const approvedSourceFormSchema = z.object({
  supplierId: z.string().trim().min(1, REQUIRED),
  itemId: z.string().trim().min(1, REQUIRED),
  manufacturerName: z.string().trim().max(200, LENGTH_ERROR),
  validUntil: z.string(),
  dataSourceCode: z.string(),
  isPlaceholder: z.boolean(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const approvedSourceEditFormSchema = approvedSourceFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type ApprovedSourceForm = z.infer<typeof approvedSourceFormSchema>;
