/** If-Match with quoted rowVersion (C0 §9). */
export const referenceIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
