/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the purchasing record being changed. */
export const purchasingIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
