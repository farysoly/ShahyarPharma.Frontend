import { formatDecimal } from '@shahyar/lib';

export function qtyDisplay(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  return formatDecimal(value);
}
