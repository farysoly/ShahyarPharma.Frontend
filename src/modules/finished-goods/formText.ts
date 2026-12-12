import { parseIntegerText } from '@shahyar/lib';

export { todayIsoDate } from '../../shared/form';

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function requiredInteger(value: string): number {
  return parseIntegerText(value.trim()) ?? 0;
}
