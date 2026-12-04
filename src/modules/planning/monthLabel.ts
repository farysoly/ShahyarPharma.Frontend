import { formatInteger, toLatinDigits } from '@shahyar/lib';
import type { TFunction } from 'i18next';

/** Jalali month label from API year + month (1..12). No calendar conversion. */
export function monthLabel(t: TFunction, year: number, month: number): string {
  const name = t(`planning.month.${toLatinDigits(formatInteger(month))}`);
  return `${name} ${formatInteger(year)}`;
}
