import { z } from 'zod';

import { DECIMAL_PATTERN, INVALID_FORMAT, REQUIRED } from '../../formText';
import { isDescriptiveSpecLine } from './specLineKind';

export const testResultFormFields = z.object({
  specTestId: z.string().trim().min(1, REQUIRED),
  minValue: z.string().nullable(),
  maxValue: z.string().nullable(),
  value: z.string().refine((v) => v.trim() === '' || DECIMAL_PATTERN.test(v.trim()), INVALID_FORMAT),
  textResult: z.string(),
  outcome: z.string(),
  changeReason: z.string(),
});

export type TestResultForm = z.infer<typeof testResultFormFields>;

export function testResultFormSchema(isEdit: boolean) {
  return testResultFormFields
    .refine(
      (v) =>
        v.specTestId === '' ||
        !isDescriptiveSpecLine(v.minValue, v.maxValue) ||
        v.outcome === 'true' ||
        v.outcome === 'false',
      { path: ['outcome'], error: REQUIRED },
    )
    .refine(
      (v) => v.specTestId === '' || isDescriptiveSpecLine(v.minValue, v.maxValue) || v.value.trim() !== '',
      { path: ['value'], error: REQUIRED },
    )
    .refine((v) => !isEdit || v.changeReason.trim() !== '', {
      path: ['changeReason'],
      error: REQUIRED,
    });
}
