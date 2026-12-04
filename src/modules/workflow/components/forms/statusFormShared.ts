import { z } from 'zod';

import { WORKFLOW_LIMITS, WORKFLOW_STATUS_COLORS, WORKFLOW_SYSTEM_MEANINGS } from '../../limits';

const REQUIRED = 'error:validation.required';
const boolField = () => z.boolean();

export const statusFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.codeMaxLength, 'error:validation.length')
    .regex(WORKFLOW_LIMITS.statusCodePattern, 'error:workflow.status.code_invalid'),
  name: z.string().trim().min(1, REQUIRED).max(WORKFLOW_LIMITS.nameMaxLength, 'error:validation.length'),
  color: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.colorMaxLength, 'error:validation.length')
    .regex(WORKFLOW_LIMITS.statusColorPattern, 'error:workflow.status.color_invalid'),
  sortOrder: z.string().regex(/^\d+$/, 'error:validation.invalid_format'),
  isInitial: boolField(),
  isTerminal: boolField(),
  isConsumable: boolField(),
  isAllocatable: boolField(),
  isSaleable: boolField(),
  countsInStock: boolField(),
  isSystemLocked: boolField(),
  systemMeaning: z.string(),
  changeReason: z.string().trim().max(WORKFLOW_LIMITS.changeReasonMaxLength, 'error:validation.length'),
});

export type StatusForm = z.infer<typeof statusFormSchema>;

export const meaningOptions = [
  { value: '', label: '—' },
  ...WORKFLOW_SYSTEM_MEANINGS.map((m) => ({ value: m, label: m })),
];

export const colorOptions = WORKFLOW_STATUS_COLORS.map((c) => ({ value: c, label: c }));
