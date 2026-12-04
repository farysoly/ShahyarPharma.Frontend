import { z } from 'zod';

import { WORKFLOW_LIMITS } from '../../limits';

const REQUIRED = 'error:validation.required';

export const transitionFormSchema = z.object({
  fromStatusId: z.string().min(1, REQUIRED),
  toStatusId: z.string().min(1, REQUIRED),
  code: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.codeMaxLength, 'error:validation.length')
    .regex(WORKFLOW_LIMITS.transitionCodePattern, 'error:workflow.transition.code_invalid'),
  name: z.string().trim().min(1, REQUIRED).max(WORKFLOW_LIMITS.nameMaxLength, 'error:validation.length'),
  permissionCode: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.permissionCodeMaxLength, 'error:validation.length'),
  signatureMeaningCode: z.string(),
  requiresReason: z.boolean(),
  isAutomatic: z.boolean(),
  changeReason: z.string().trim().max(WORKFLOW_LIMITS.changeReasonMaxLength, 'error:validation.length'),
});

export type TransitionForm = z.infer<typeof transitionFormSchema>;
