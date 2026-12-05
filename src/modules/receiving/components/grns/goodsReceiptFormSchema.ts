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

export const goodsReceiptLineSchema = z.object({
  poLineId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  supplierLotNo: z.string(),
  manufacturerName: z.string(),
  mfgDate: z.string(),
  expiryDate: z.string().trim().min(1, REQUIRED),
  containerCount: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  qtyReceived: z.string().trim().min(1, REQUIRED).regex(DECIMAL_PATTERN, INVALID_FORMAT),
  unitId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  qtyPerContainer: optionalDecimal,
  damageNote: z.string(),
  inspectionOk: z.boolean(),
  inspectionCoa: z.boolean(),
  inspectionSeal: z.boolean(),
  inspectionLabel: z.boolean(),
  inspectionPackage: z.boolean(),
});

export const goodsReceiptFormSchema = z.object({
  purchaseOrderId: z.string().trim().min(1, REQUIRED).regex(INTEGER_PATTERN, INVALID_FORMAT),
  receivedAt: z.string(),
  deliveryDocRef: z.string(),
  lines: z.array(goodsReceiptLineSchema).min(1, REQUIRED),
  changeReason: z.string().trim().max(CHANGE_REASON_MAX_LENGTH, LENGTH_ERROR),
});

export const goodsReceiptEditFormSchema = goodsReceiptFormSchema.refine(
  (v) => v.changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

export type GoodsReceiptLineForm = z.infer<typeof goodsReceiptLineSchema>;
export type GoodsReceiptForm = z.infer<typeof goodsReceiptFormSchema>;

export const emptyGrnLine = (): GoodsReceiptLineForm => ({
  poLineId: '',
  supplierLotNo: '',
  manufacturerName: '',
  mfgDate: '',
  expiryDate: '',
  containerCount: '1',
  qtyReceived: '',
  unitId: '',
  qtyPerContainer: '',
  damageNote: '',
  inspectionOk: true,
  inspectionCoa: false,
  inspectionSeal: false,
  inspectionLabel: false,
  inspectionPackage: false,
});
