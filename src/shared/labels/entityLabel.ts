/** Display «نام (کد)» or the name alone. Never prefixes an id onto the name. */
export function entityLabel(name: string | null | undefined, code?: string | null): string {
  const n = name?.trim() ?? '';
  const c = code?.trim() ?? '';
  if (n === '') {
    return c;
  }
  if (c === '') {
    return n;
  }
  return `${n} (${c})`;
}
