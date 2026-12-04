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

export const openingLineSchema = z.object({
  itemId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  supplierLotNo: z.string(),
  lotStatusCode: z.string().trim().min(1, REQUIRED),
  qty: z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT),
  unitId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  mfgDate: z.string(),
  expiryDate: z.string().trim().min(1, REQUIRED),
  retestDate: z.string(),
  assayPct: optionalDecimal,
  locationId: optionalInteger,
  containerCount: optionalInteger,
});

export const openingFormSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(CHANGE_REASON_MIN_LENGTH, CHANGE_REASON_MIN_ERROR)
    .max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
  dataSourceCode: z.string(),
  lines: z.array(openingLineSchema).min(1, REQUIRED),
});

export type OpeningLineForm = z.infer<typeof openingLineSchema>;
export type OpeningForm = z.infer<typeof openingFormSchema>;

export const emptyOpeningLine = (): OpeningLineForm => ({
  itemId: '',
  supplierLotNo: '',
  lotStatusCode: '',
  qty: '',
  unitId: '',
  mfgDate: '',
  expiryDate: '',
  retestDate: '',
  assayPct: '',
  locationId: '',
  containerCount: '',
});
