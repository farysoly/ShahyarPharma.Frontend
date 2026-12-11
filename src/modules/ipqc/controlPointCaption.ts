/** Persian name of an IPQC control point (P15 / P56 / P72). */
export function controlPointCaption(t: (k: string) => string, code: string): string {
  const key = `ipqc.queue.${code.toLowerCase()}`;
  const name = t(key);
  if (name === key || name === '') return t('ipqc.decision.point');
  return name;
}
