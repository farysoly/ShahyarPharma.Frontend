import { isApiError } from '@shahyar/api';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  shape: Record<string, unknown>,
  setError: UseFormSetError<T>,
): void {
  if (!isApiError(error)) return;
  for (const [field, text] of Object.entries(error.fieldErrors())) {
    if (field in shape) setError(field as Path<T>, { message: text });
  }
}
