import { parseIntegerText } from '@shahyar/lib';

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function requiredInteger(value: string): number {
  return parseIntegerText(value.trim()) ?? 0;
}
