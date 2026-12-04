import { parseIntegerText } from '@shahyar/lib';

export const REQUIRED = 'error:validation.required';
export const INVALID_FORMAT = 'error:validation.invalid_format';
export const LENGTH_ERROR = 'error:validation.length';
export const CHANGE_REASON_MIN_ERROR = 'error:workflow.changeReasonMinLength';
export const CHANGE_REASON_MIN_LENGTH = 5;
export const CHANGE_REASON_MAX_LENGTH = 500;
export const DECIMAL_PATTERN = /^-?\d{1,12}(\.\d{1,6})?$/;
export const INTEGER_PATTERN = /^\d+$/;

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function optionalInteger(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  return parseIntegerText(trimmed);
}

export function requiredInteger(value: string): number {
  return parseIntegerText(value.trim()) ?? 0;
}

export function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  const raw: unknown = Object.hasOwn(source, key) ? Reflect.get(source, key) : undefined;
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}
