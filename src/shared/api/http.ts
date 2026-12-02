/**
 * The ONLY place where `fetch` is allowed (eslint no-restricted-globals override).
 * F3 turns this into the Orval mutator: credentials 'include', X-CSRF-Token, X-Correlation-Id, ProblemDetails mapping (C0 §6–§7).
 */
export async function http<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, { ...init, credentials: 'include' });
  if (!response.ok) {
    throw new Error(`HTTP ${String(response.status)}`);
  }
  return (await response.json()) as T;
}
