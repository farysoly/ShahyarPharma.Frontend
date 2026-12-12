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

/** Local ISO date → UTC instant at local midnight (not UTC midnight). */
export function toUtcInstant(isoDate: string): string | null {
  const trimmed = isoDate.trim();
  if (trimmed === '') return null;
  const match = ISO_DATE.exec(trimmed);
  if (match === null) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const local = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (Number.isNaN(local.getTime())) return null;
  return local.toISOString();
}
