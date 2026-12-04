import { formatInteger, toLatinDigits } from '@shahyar/lib';
import type { TFunction } from 'i18next';

const MONTH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export function monthOptions(t: TFunction): readonly { value: string; label: string }[] {
  return MONTH_NUMBERS.map((month) => {
    const latin = toLatinDigits(formatInteger(month));
    return {
      value: latin,
      label: t(`planning.month.${latin}`),
    };
  });
}
