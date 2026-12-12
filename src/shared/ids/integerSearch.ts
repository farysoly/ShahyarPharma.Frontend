import { parseIntegerText } from '@shahyar/lib';

function unquoteSearchText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length < 2 || !trimmed.startsWith('"') || !trimmed.endsWith('"')) return trimmed;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    return typeof parsed === 'string' ? parsed : trimmed;
  } catch {
    return trimmed.slice(1, -1);
  }
}

/** Number, plain string, or legacy JSON-quoted `"8"`. */
export function integerSearchValue(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  return parseIntegerText(unquoteSearchText(raw));
}

export function integerSearchParam(search: Record<string, unknown>, key: string): number | undefined {
  const parsed = integerSearchValue(search[key]);
  return parsed ?? undefined;
}

export function integerFromSearch(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  return integerSearchValue(Reflect.get(source, key));
}

export function isSearchFlagOn(raw: unknown): boolean {
  return raw === '1' || raw === 1 || raw === true;
}
