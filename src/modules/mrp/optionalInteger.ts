import { parseIntegerText } from '@shahyar/lib';

export function optionalInteger(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  return parseIntegerText(trimmed);
}
