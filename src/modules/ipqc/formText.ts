export const CHANGE_REASON_MIN_LENGTH = 5;

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
