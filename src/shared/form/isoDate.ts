import { shiftJalaliDay, toGregorian, toJalali, todayJalali, type JalaliDate } from '@shahyar/lib';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function toIso(date: JalaliDate): string {
  const g = toGregorian(date.jy, date.jm, date.jd);
  const month = String(g.gm).padStart(2, '0');
  const day = String(g.gd).padStart(2, '0');
  return String(g.gy) + '-' + month + '-' + day;
}

/** Today (browser zone) as ISO 'YYYY-MM-DD'. */
export function todayIsoDate(): string {
  return toIso(todayJalali());
}

/** ISO 'YYYY-MM-DD' shifted by whole days; returns the input unchanged when it is not an ISO date. */
export function addDaysIso(iso: string, days: number): string {
  const match = ISO_DATE.exec(iso.trim());
  if (match === null) return iso;
  const jalali = toJalali(Number(match[1]), Number(match[2]), Number(match[3]));
  return toIso(shiftJalaliDay(jalali, days));
}
