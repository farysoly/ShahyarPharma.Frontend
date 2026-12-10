/** Area.entity for three-part codes; area only when the code has two parts. */
export function permissionGroupCode(code: string): string {
  const parts = code.split('.');
  if (parts.length <= 2) return parts[0] ?? code;
  return `${parts[0] ?? ''}.${parts[1] ?? ''}`;
}
