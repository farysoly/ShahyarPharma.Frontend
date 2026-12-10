export { CHANGE_REASON_MIN_LENGTH } from '../../shared/form';

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
