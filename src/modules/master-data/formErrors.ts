import { applyFieldErrors as applyPlatformFieldErrors, collectFieldErrors } from '@shahyar/form-fields';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

const CHANGE_REASON = 'changeReason';

export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  shape: Record<string, unknown>,
  setError: UseFormSetError<T>,
): void {
  applyPlatformFieldErrors(error, shape, setError);
  const fields = collectFieldErrors(error);
  const reasonMessage = fields[CHANGE_REASON];
  if (reasonMessage !== undefined && CHANGE_REASON in shape) {
    setError(CHANGE_REASON as Path<T>, { message: reasonMessage });
  }
}

export function fieldErrorName(field: string, label: (key: string) => string): string {
  return field === CHANGE_REASON ? label('field.reason') : field;
}
