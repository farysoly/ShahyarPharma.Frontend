import { formatInteger, toLatinDigits, todayJalali } from '@shahyar/lib';

/** Inclusive Jalali month range ending this month and covering `months` months. */
export function defaultJalaliRange(months: number): {
  readonly fromYear: string;
  readonly fromMonth: string;
  readonly toYear: string;
  readonly toMonth: string;
} {
  const today = todayJalali();
  let year = today.jy;
  let month = today.jm - (months - 1);
  while (month <= 0) {
    month += 12;
    year -= 1;
  }
  return {
    fromYear: toLatinDigits(formatInteger(year)),
    fromMonth: toLatinDigits(formatInteger(month)),
    toYear: toLatinDigits(formatInteger(today.jy)),
    toMonth: toLatinDigits(formatInteger(today.jm)),
  };
}
