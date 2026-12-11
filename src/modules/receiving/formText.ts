import { formatJalaliDateTime, parseIntegerText, parseJalaliDate } from '@shahyar/lib';

import { todayIsoDate } from '../../shared/form';
import { emptyCell } from '../../shared/list';

export const LENGTH_ERROR = 'error:validation.length';
export const CHANGE_REASON_MIN_ERROR = 'error:workflow.changeReasonMinLength';
export { CHANGE_REASON_MIN_LENGTH, INVALID_FORMAT, REQUIRED, todayIsoDate } from '../../shared/form';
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

/** Local ISO date → UTC instant at local midnight (not UTC midnight). */
export function toUtcInstant(isoDate: string): string | null {
  const trimmed = isoDate.trim();
  if (trimmed === '') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (match === null) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const local = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (Number.isNaN(local.getTime())) return null;
  return local.toISOString();
}
