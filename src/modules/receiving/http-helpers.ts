/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the goods receipt being changed. */
export const receivingIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
