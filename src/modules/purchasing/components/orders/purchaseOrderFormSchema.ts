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

export const purchaseOrderLineSchema = z.object({
  itemId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  qty: z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT),
  unitId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  unitPrice: z.string().refine((v) => v.trim() === '' || DECIMAL_PATTERN.test(v.trim()), INVALID_FORMAT),
  receivedQty: z.string(),
});

export const purchaseOrderFormSchema = z.object({
  supplierId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  expectedDate: z.string(),
  currencyCode: z.string().trim().max(3, LENGTH_ERROR),
  lines: z.array(purchaseOrderLineSchema).min(1, REQUIRED),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const purchaseOrderEditFormSchema = purchaseOrderFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type PurchaseOrderForm = z.infer<typeof purchaseOrderFormSchema>;
export type PurchaseOrderLineForm = z.infer<typeof purchaseOrderLineSchema>;

export const emptyPurchaseOrderLine = (): PurchaseOrderLineForm => ({
  itemId: '',
  qty: '',
  unitId: '',
  unitPrice: '',
  receivedQty: '',
});
