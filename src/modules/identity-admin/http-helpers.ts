/** If-Match with quoted rowVersion (C0 §9). */
export const identityIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
