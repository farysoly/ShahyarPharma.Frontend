/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the record being changed. */
export const masterDataIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
