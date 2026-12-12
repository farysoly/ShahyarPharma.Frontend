import { parseSearchWith, stringifySearchWith } from '@tanstack/react-router';

/**
 * Router search serialize without JSON-quoting primitives.
 * Default TanStack `JSON.stringify("8")` becomes `?id=%228%22`.
 */
export const stringifyPlainSearch = stringifySearchWith((value: unknown) => {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
});

/** Accept unquoted `8` and legacy JSON-quoted `"8"`. */
export const parsePlainSearch = parseSearchWith((value: string) => {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
});
