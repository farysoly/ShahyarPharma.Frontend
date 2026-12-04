import { z } from 'zod';

import {
  CHANGE_REASON_MAX_LENGTH,
  CHANGE_REASON_MIN_ERROR,
  CHANGE_REASON_MIN_LENGTH,
  LENGTH_ERROR,
  REQUIRED,
} from '../../formText';

export const locationFormSchema = z.object({
  code: z.string().trim().min(1, REQUIRED).max(50, LENGTH_ERROR),
  name: z.string().trim().min(1, REQUIRED).max(200, LENGTH_ERROR),
  zoneCode: z.string().trim().min(1, REQUIRED),
  storageConditionCode: z.string(),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const locationEditFormSchema = locationFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type LocationForm = z.infer<typeof locationFormSchema>;
