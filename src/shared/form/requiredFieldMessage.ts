import type { TFunction } from 'i18next';

import { shouldValidateOnChange } from './shouldValidateOnChange';
import { INVALID_FORMAT, REQUIRED } from './validationMessageKeys';

/** Required-field copy with the visible label: enter vs select (lists/pickers/dates). */
export function requiredFieldMessage(
  label: string,
  kind: 'enter' | 'select' = 'enter',
  translate: TFunction,
): string {
  const key = kind === 'select' ? 'shared.form.requiredSelect' : 'shared.form.requiredEnter';
  return translate(key, { label });
}

/** Maps a Zod/i18n error key to the labelled required/format sentence, or `translate` for other keys. */
export function formFieldMessage(
  message: string | undefined,
  label: string,
  translate: TFunction,
  kind: 'enter' | 'select' = 'enter',
): string | undefined {
  if (message === undefined || message === '') return undefined;
  if (message === REQUIRED) return requiredFieldMessage(label, kind, translate);
  if (message === INVALID_FORMAT) return `${label}: ${translate(message)}`;
  return translate(message);
}

/** Field error after touch or submit, with the field label in the required/format copy. */
export function labelledFieldError(
  formState: { readonly isSubmitted: boolean; readonly touchedFields: unknown; readonly errors: unknown },
  name: string,
  label: string,
  translate: TFunction,
  kind: 'enter' | 'select' = 'enter',
): string | undefined {
  if (!shouldValidateOnChange(formState, name)) return undefined;
  return formFieldMessage(errorMessageAt(formState.errors, name), label, translate, kind);
}

function errorMessageAt(errors: unknown, name: string): string | undefined {
  let current: unknown = errors;
  for (const part of name
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter((p) => p !== '')) {
    if (current === undefined || current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  if (current !== undefined && current !== null && typeof current === 'object' && 'message' in current) {
    const message = (current as { message?: unknown }).message;
    return typeof message === 'string' ? message : undefined;
  }
  return undefined;
}
