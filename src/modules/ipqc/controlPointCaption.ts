/** Control point code with Persian name: P15 — لات مادهٔ ردشده. */
export function controlPointCaption(t: (k: string) => string, code: string): string {
  const key = `ipqc.queue.${code.toLowerCase()}`;
  const name = t(key);
  if (name === key || name === '') return code;
  return `${code} — ${name}`;
}
