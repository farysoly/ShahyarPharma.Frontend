/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the MRP record being changed. */
export const mrpIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
