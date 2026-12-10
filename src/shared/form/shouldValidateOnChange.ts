/** True after submit, or after this field was already touched — never on first paint / initial setValue. */
export function shouldValidateOnChange(
  formState: { readonly isSubmitted: boolean; readonly touchedFields: unknown },
  name: string,
): boolean {
  return formState.isSubmitted || fieldPathTouched(formState.touchedFields, name);
}

export function setValueValidateOpts(
  formState: { readonly isSubmitted: boolean; readonly touchedFields: unknown },
  name: string,
): { readonly shouldTouch: true; readonly shouldValidate: boolean } {
  return { shouldTouch: true, shouldValidate: shouldValidateOnChange(formState, name) };
}

function fieldPathTouched(touched: unknown, name: string): boolean {
  let current: unknown = touched;
  for (const part of name
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter((p) => p !== '')) {
    if (current === true) return true;
    if (current === undefined || current === null || typeof current !== 'object') return false;
    current = (current as Record<string, unknown>)[part];
  }
  return current === true;
}
