import { MAX_COUNT_VALUE, parseCountInteger } from '../../../../shared/qty';

export function countFieldError(value: string, integerOnly: string, tooLarge: string): string | undefined {
  if (value.trim() === '') {
    return undefined;
  }

  const parsed = parseCountInteger(value);
  if (parsed === null) {
    return integerOnly;
  }

  return parsed > MAX_COUNT_VALUE ? tooLarge : undefined;
}
