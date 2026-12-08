import { formatInteger, toLatinDigits, todayJalali } from '@shahyar/lib';

const YEARS_BACK = 20;

/** Jalali years from this year down to 20 years ago (this year first). */
export function yearOptions(): readonly { value: string; label: string }[] {
  const current = todayJalali().jy;
  const years: { value: string; label: string }[] = [];
  for (let year = current; year >= current - YEARS_BACK; year -= 1) {
    const latin = toLatinDigits(formatInteger(year));
    years.push({ value: latin, label: formatInteger(year) });
  }
  return years;
}
