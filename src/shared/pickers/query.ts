export interface Paged<T> {
  readonly items: readonly T[];
  readonly total: number;
}

export function withQuery(
  path: string,
  params: Readonly<Record<string, string | number | boolean | undefined>>,
): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    q.set(key, String(value));
  }
  const qs = q.toString();
  return qs === '' ? path : `${path}?${qs}`;
}

export function codeName(code: string | null | undefined, name: string): string {
  return code === null || code === undefined || code === '' ? name : `${code} — ${name}`;
}
