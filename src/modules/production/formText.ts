import { parseIntegerText } from '@shahyar/lib';

export const DECIMAL_PATTERN = /^-?\d{1,12}(\.\d{1,6})?$/;
export { CHANGE_REASON_MIN_LENGTH } from '../../shared/form';

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function optionalInteger(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  return parseIntegerText(trimmed);
}
