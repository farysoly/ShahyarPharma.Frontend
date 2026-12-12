import { formatJalaliDateTime, parseIntegerText, parseJalaliDate } from '@shahyar/lib';

import { todayIsoDate } from '../../shared/form';
import { emptyCell } from '../../shared/list';

export const LENGTH_ERROR = 'error:validation.length';
export const CHANGE_REASON_MIN_ERROR = 'error:workflow.changeReasonMinLength';
export {
  CHANGE_REASON_MIN_LENGTH,
  INVALID_FORMAT,
  REQUIRED,
  todayIsoDate,
  toUtcInstant,
} from '../../shared/form';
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

/** API UTC instant → local ISO date for JalaliDateField (browser zone = Tehran). */
export function utcInstantToIsoDate(utc: string | null | undefined): string {
  const formatted = formatJalaliDateTime(utc);
  const datePart = formatted.trim().split(/\s+/)[0] ?? '';
  return parseJalaliDate(datePart) ?? todayIsoDate();
}

/** API UTC instant → Jalali date only (no time) for GRN received-date display. */
export function formatReceivedDate(utc: string | null | undefined): string {
  const formatted = formatJalaliDateTime(utc);
  const datePart = formatted.trim().split(/\s+/)[0] ?? '';
  return datePart === '' ? emptyCell(null) : datePart;
}
