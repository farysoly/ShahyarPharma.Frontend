/** Lookup test code → «CODE — name», or the code alone when the name is missing. */
export function formatTestLabel(code: string | null | undefined, lookup: (code: string) => string): string {
  const trimmed = code?.trim() ?? '';
  if (trimmed === '') return '—';
  const name = lookup(trimmed);
  return name === trimmed || name.trim() === '' ? trimmed : `${trimmed} — ${name}`;
}
