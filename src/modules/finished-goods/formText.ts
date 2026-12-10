import { parseIntegerText } from '@shahyar/lib';

export { todayIsoDate } from '../../shared/form';

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function requiredInteger(value: string): number {
  return parseIntegerText(value.trim()) ?? 0;
}

export function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  return typeof raw === 'string' ? parseIntegerText(raw) : typeof raw === 'number' ? raw : null;
}
