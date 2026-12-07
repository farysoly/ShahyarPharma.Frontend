import { parseIntegerText } from '@shahyar/lib';

export const REQUIRED = 'error:validation.required';
export const INVALID_FORMAT = 'error:validation.invalid_format';
export const LENGTH_ERROR = 'error:validation.length';
export const CHANGE_REASON_MIN_ERROR = 'error:workflow.changeReasonMinLength';
export const CHANGE_REASON_MIN_LENGTH = 5;
export const CHANGE_REASON_MAX_LENGTH = 500;
export const DECIMAL_PATTERN = /^-?\d{1,12}(\.\d{1,6})?$/;
export const PERCENT_PATTERN = /^-?\d{1,5}(\.\d{1,4})?$/;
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

export function formatPercent(value: string): string | null {
  const trimmed = emptyToNull(value);
  if (trimmed === null) return null;
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (match === null) return trimmed;
  const sign = match[1] ?? '';
  const intPart = match[2] ?? '0';
  const fraction = (match[3] ?? '').slice(0, 4).padEnd(4, '0');
  return `${sign}${intPart}.${fraction}`;
}
