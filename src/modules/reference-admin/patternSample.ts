/** Example number from a series pattern (tokens per NumberPattern: YYYY/YY/MM, #{1,10}, caller like PRD). */
export function patternSample(pattern: string): string {
  if (pattern === '') return '';
  return pattern.replace(/\{(YYYY|YY|MM|#{1,10}|[A-Z]{2,10})\}/g, (_, token: string) => {
    if (token === 'YYYY') return '2026';
    if (token === 'YY') return '26';
    if (token === 'MM') return '01';
    if (token.startsWith('#')) return '1'.padStart(token.length, '0');
    return 'ABC';
  });
}
