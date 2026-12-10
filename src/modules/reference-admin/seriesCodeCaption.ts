import type { CodeLabelKind } from '../../shared/labels';

/** Series code with a short Persian gloss: ITM «کالا». Falls back to nameFa. */
export function seriesCodeCaption(
  code: string,
  nameFa: string,
  label: (kind: CodeLabelKind, code: string) => string,
): string {
  const named = label('series', code);
  const gloss = named === code ? nameFa : named;
  if (gloss === '') return code;
  return `${code} «${gloss}»`;
}
